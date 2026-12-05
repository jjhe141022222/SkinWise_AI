# My Beauty World — Stage 1 API Documentation

**Base Prefix:** `/api/v1/beauty-world`  
**Authentication:** All endpoints require `Authorization: Bearer <access_token>` (`get_current_user`).

---

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/avatar/options` | Returns valid `avatar_options`, `room_themes`, and `decorations` |
| `GET` | `/avatar` | Returns authenticated user's avatar (creates default if absent) |
| `PUT` | `/avatar` | Validates and updates `appearance`, `fashion`, `expression`, `pose` |
| `GET` | `/room` | Returns user's Beauty Room + real `owned_shelf_products` |
| `PUT` | `/room` | Validates and updates `theme_id`, `color_variant`, and `zones` |
| `POST` | `/room/reset` | Resets Beauty Room to default theme and layout |
| `GET` | `/experience` | Returns `total_xp`, `level`, `title`, `next_level_xp`, and `xp_rules` |
| `GET` | `/rewards/history` | Lists user's `RewardTransaction` audit history |
| `POST` | `/rewards/claim` | Claims XP for a validated backend event (`extra="forbid"` rejects client XP) |
| `GET` | `/achievements` | Lists all achievements with user's `unlocked` / `unlocked_at` state |
| `GET` | `/collection` | Lists collection items with `unlocked` and `equipped` state |
| `POST` | `/collection/equip` | Equips/unequips an owned item (403 if locked/unowned) |

---

## Reward Claim Rules (`POST /api/v1/beauty-world/rewards/claim`)

Request body:
```json
{
  "action_type": "initial_skin_assessment",
  "idempotency_key": "assess-init-1",
  "metadata": {}
}
```
- **Configured Actions:** `initial_skin_assessment` (100 XP, one-time), `skin_diary_entry` (20 XP, 2/day), `ingredient_learning` (20 XP, 5/day), `routine_checklist` (15 XP, 2/day), `beauty_quest` (50 XP), `weekly_goal` (75 XP, 1/week).
- **Forbidden Actions (400):** `product_purchase`, `excessive_usage`, `facial_photo_upload`.
