from fastapi import HTTPException, status


class AppException(HTTPException):
    def __init__(self, status_code: int, code: str, message: str):
        super().__init__(
            status_code=status_code,
            detail={"code": code, "message": message},
        )


def unauthorized_error(message: str = "Authentication required") -> AppException:
    return AppException(status.HTTP_401_UNAUTHORIZED, "UNAUTHORIZED", message)


def forbidden_error(message: str = "Access denied") -> AppException:
    return AppException(status.HTTP_403_FORBIDDEN, "FORBIDDEN", message)


def not_found_error(resource: str = "Resource") -> AppException:
    return AppException(status.HTTP_404_NOT_FOUND, "NOT_FOUND", f"{resource} not found")


def conflict_error(message: str = "Resource conflict") -> AppException:
    return AppException(status.HTTP_409_CONFLICT, "CONFLICT", message)
