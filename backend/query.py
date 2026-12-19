import re


def parse_count(raw: str, minimum: int, maximum: int | None = None) -> int | None:
    if not re.fullmatch(r"[+-]?\d+", raw.strip()):
        return None
    try:
        count = int(raw)
    except ValueError:
        return None
    if count < minimum or (maximum is not None and count > maximum):
        return None
    return count
