from concurrent.futures import ThreadPoolExecutor

from app.services.beauty_world.schemas import RewardClaimRequest
from app.services.beauty_world.service import BeautyWorldService


def _login(client, email: str, password: str = "StrongPass123!") -> dict:
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": password, "full_name": "Beauty Explorer"},
    )
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_beauty_world_requires_auth(client):
    for path in (
        "/api/v1/beauty-world/avatar",
        "/api/v1/beauty-world/avatar/options",
        "/api/v1/beauty-world/room",
        "/api/v1/beauty-world/experience",
        "/api/v1/beauty-world/rewards/history",
        "/api/v1/beauty-world/achievements",
        "/api/v1/beauty-world/collection",
    ):
        assert client.get(path).status_code == 401

    assert (
        client.post(
            "/api/v1/beauty-world/rewards/claim",
            json={"action_type": "initial_skin_assessment", "idempotency_key": "k-unauth-1"},
        ).status_code
        == 401
    )


def test_avatar_creation_update_validation_and_isolation(client):
    hdr_a = _login(client, "bw_avatar_a@example.com")
    hdr_b = _login(client, "bw_avatar_b@example.com")

    r_get = client.get("/api/v1/beauty-world/avatar", headers=hdr_a)
    assert r_get.status_code == 200
    assert r_get.json()["appearance"]["hairstyle"] == "long_waves"

    r_put = client.put(
        "/api/v1/beauty-world/avatar",
        headers=hdr_a,
        json={
            "appearance": {"hairstyle": "high_bun", "hair_color": "lavender_mist"},
            "fashion": {"top": "satin_blouse"},
            "expression": "excited",
            "pose": "waving",
        },
    )
    assert r_put.status_code == 200
    body = r_put.json()
    assert body["appearance"]["hairstyle"] == "high_bun"
    assert body["expression"] == "excited"
    assert body["pose"] == "waving"

    # Invalid option rejected
    r_bad = client.put(
        "/api/v1/beauty-world/avatar",
        headers=hdr_a,
        json={"appearance": {"hairstyle": "invalid_hairstyle"}},
    )
    assert r_bad.status_code == 400

    # User B has independent default avatar
    r_b = client.get("/api/v1/beauty-world/avatar", headers=hdr_b)
    assert r_b.status_code == 200
    assert r_b.json()["appearance"]["hairstyle"] == "long_waves"
    assert r_b.json()["user_id"] != body["user_id"]


def test_beauty_room_persistence_validation_and_reset(client):
    hdr_a = _login(client, "bw_room_a@example.com")
    hdr_b = _login(client, "bw_room_b@example.com")

    r_get = client.get("/api/v1/beauty-world/room", headers=hdr_a)
    assert r_get.status_code == 200
    assert r_get.json()["theme_id"] == "dark_cherry_boudoir"

    r_upd = client.put(
        "/api/v1/beauty-world/room",
        headers=hdr_a,
        json={
            "theme_id": "lavender_sanctuary",
            "color_variant": "soft_lavender",
            "zones": {"vanity": ["vanity_mirror"], "decoration": ["potted_monstera", "peony_vase"]},
        },
    )
    assert r_upd.status_code == 200
    assert r_upd.json()["theme_id"] == "lavender_sanctuary"
    assert "peony_vase" in r_upd.json()["layout"]["zones"]["decoration"]

    # Invalid theme rejected
    assert (
        client.put(
            "/api/v1/beauty-world/room",
            headers=hdr_a,
            json={"theme_id": "neon_arcade"},
        ).status_code
        == 400
    )

    # User B remains on default room
    assert client.get("/api/v1/beauty-world/room", headers=hdr_b).json()["theme_id"] == "dark_cherry_boudoir"

    # Reset restores default
    r_reset = client.post("/api/v1/beauty-world/room/reset", headers=hdr_a)
    assert r_reset.status_code == 200
    assert r_reset.json()["theme_id"] == "dark_cherry_boudoir"


def test_xp_integrity_anti_cheat_and_achievement_unlocks(client):
    hdr_a = _login(client, "bw_xp_a@example.com")
    hdr_b = _login(client, "bw_xp_b@example.com")

    # Reject client-supplied XP fields
    r_cheat = client.post(
        "/api/v1/beauty-world/rewards/claim",
        headers=hdr_a,
        json={"action_type": "initial_skin_assessment", "idempotency_key": "cheat-1", "xp_awarded": 9999},
    )
    assert r_cheat.status_code == 422

    # Reject forbidden non-rewardable actions
    for bad_action in ("product_purchase", "facial_photo_upload", "excessive_usage"):
        r_forbid = client.post(
            "/api/v1/beauty-world/rewards/claim",
            headers=hdr_a,
            json={"action_type": bad_action, "idempotency_key": f"forbid-{bad_action}"},
        )
        assert r_forbid.status_code == 400

    # Valid initial assessment -> 100 XP -> Level 2 + achievement + collection unlocks
    r_ok = client.post(
        "/api/v1/beauty-world/rewards/claim",
        headers=hdr_a,
        json={"action_type": "initial_skin_assessment", "idempotency_key": "assess-init-1"},
    )
    assert r_ok.status_code == 200
    data = r_ok.json()
    assert data["awarded"] is True
    assert data["xp_awarded"] == 100
    assert data["total_xp"] == 100
    assert data["level"] == 2
    assert data["title"] == "Skin Explorer"
    assert "skin_explorer_first_assessment" in data["newly_unlocked_achievements"]
    assert "rose_slip_dress" in data["newly_unlocked_items"]

    # Replay same idempotency_key -> no duplicate XP
    r_dup = client.post(
        "/api/v1/beauty-world/rewards/claim",
        headers=hdr_a,
        json={"action_type": "initial_skin_assessment", "idempotency_key": "assess-init-1"},
    )
    assert r_dup.status_code == 200
    assert r_dup.json()["awarded"] is False
    assert r_dup.json()["duplicate"] is True
    assert r_dup.json()["total_xp"] == 100

    # Different idempotency_key for one-time action -> still prevented
    r_dup2 = client.post(
        "/api/v1/beauty-world/rewards/claim",
        headers=hdr_a,
        json={"action_type": "initial_skin_assessment", "idempotency_key": "assess-init-2"},
    )
    assert r_dup2.status_code == 200
    assert r_dup2.json()["awarded"] is False
    assert r_dup2.json()["reason"] == "one_time_already_claimed"

    # Daily limit on routine_checklist (max 2/day)
    assert (
        client.post(
            "/api/v1/beauty-world/rewards/claim",
            headers=hdr_a,
            json={"action_type": "routine_checklist", "idempotency_key": "rc-1"},
        ).json()["awarded"]
        is True
    )
    assert (
        client.post(
            "/api/v1/beauty-world/rewards/claim",
            headers=hdr_a,
            json={"action_type": "routine_checklist", "idempotency_key": "rc-2"},
        ).json()["awarded"]
        is True
    )
    r_limit = client.post(
        "/api/v1/beauty-world/rewards/claim",
        headers=hdr_a,
        json={"action_type": "routine_checklist", "idempotency_key": "rc-3"},
    )
    assert r_limit.json()["awarded"] is False
    assert r_limit.json()["reason"] == "daily_limit_reached"

    # Collection equip: locked Level 5 item forbidden; unlocked Level 2 item allowed; User B isolated
    assert (
        client.post(
            "/api/v1/beauty-world/collection/equip",
            headers=hdr_a,
            json={"item_key": "lavender_wrap_dress", "equipped": True},
        ).status_code
        == 403
    )
    r_eq = client.post(
        "/api/v1/beauty-world/collection/equip",
        headers=hdr_a,
        json={"item_key": "rose_slip_dress", "equipped": True},
    )
    assert r_eq.status_code == 200
    equipped_keys = {i["item_key"] for i in r_eq.json() if i["equipped"]}
    assert "rose_slip_dress" in equipped_keys

    # User B (Level 1) cannot equip User A's Level 2 item
    assert (
        client.post(
            "/api/v1/beauty-world/collection/equip",
            headers=hdr_b,
            json={"item_key": "rose_slip_dress", "equipped": True},
        ).status_code
        == 403
    )


def test_concurrent_duplicate_reward_prevention(client, db_session_factory):
    hdr = _login(client, "bw_concurrent@example.com")
    me = client.get("/api/v1/beauty-world/avatar", headers=hdr).json()
    user_id = me["user_id"]

    def worker(_):
        with db_session_factory() as db:
            svc = BeautyWorldService(db)
            return svc.claim_reward(
                user_id,
                RewardClaimRequest(
                    action_type="beauty_quest",
                    idempotency_key="concurrent-quest-1",
                ),
            )

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(worker, [1, 2]))

    awarded_count = sum(1 for r in results if r.awarded)
    assert awarded_count == 1
    assert client.get("/api/v1/beauty-world/experience", headers=hdr).json()["total_xp"] == 50
