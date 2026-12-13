"""Application logging.

Without this the global exception handler swallowed every traceback, leaving
production failures with no diagnosable record.
"""

import logging
import sys


def configure_logging(level: str = "INFO") -> None:
    root = logging.getLogger()
    if root.handlers:  # already configured (e.g. by uvicorn)
        return

    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(
        logging.Formatter(
            "%(asctime)s %(levelname)-8s %(name)s | %(message)s",
            datefmt="%Y-%m-%dT%H:%M:%S%z",
        )
    )
    root.addHandler(handler)
    root.setLevel(level.upper())

    # SQLAlchemy's own INFO output is extremely noisy; warnings only.
    logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)
