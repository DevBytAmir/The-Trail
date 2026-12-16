"""
database_manager.py

MySQL DatabaseManager for read and write operations.

This module provides a singleton-style database manager for connecting to a MySQL
database, executing queries safely, and handling cursors with automatic transaction
management.
"""

from collections.abc import Generator
from contextlib import contextmanager
from typing import Any

import mysql.connector
from mysql.connector import errorcode

from backend.config import DATABASE


class DatabaseManager:
    """
    Singleton MySQL database connection manager.

    Manages a single shared connection to the MySQL database.
    """

    _connection: Any = None

    @classmethod
    def connect(cls) -> Any:
        """
        Establish a MySQL connection or return the existing one.

        Returns:
            Any: Active MySQL connection object.

        Raises:
            RuntimeError: If connection fails due to invalid credentials,
                missing database, or other errors.
        """
        if cls._connection and cls._connection.is_connected():
            return cls._connection

        try:
            cls._connection = mysql.connector.connect(**DATABASE)
        except mysql.connector.Error as err:
            if err.errno == errorcode.ER_ACCESS_DENIED_ERROR:
                raise RuntimeError("Access denied. Check database credentials.") from err
            if err.errno == errorcode.ER_BAD_DB_ERROR:
                raise RuntimeError(f"Database '{DATABASE.get('database')}' does not exist.") from err
            raise RuntimeError(f"Unable to connect to the database: {err}") from err

        return cls._connection

    @classmethod
    def disconnect(cls) -> None:
        """
        Close the shared database connection if it is open.

        This should be called on application shutdown to release resources.
        """
        if cls._connection and cls._connection.is_connected():
            cls._connection.close()
            cls._connection = None

    @classmethod
    @contextmanager
    def cursor(
        cls, dictionary: bool = True, autocommit: bool = True, buffered: bool = True
    ) -> Generator[Any, None, None]:
        """
        Context manager for executing SQL queries with a database cursor.

        Automatically commits transactions if `autocommit=True` or rolls
        back on exception. Ensures the cursor is closed after use.

        Args:
            dictionary (bool): Return rows as dictionaries (default True).
            autocommit (bool): Commit transactions automatically (default True).
            buffered (bool): Buffer all results for safe iteration (default True).

        Yields:
            Any: MySQL cursor object ready for query execution.
        """
        connection = cls.connect()
        cursor = connection.cursor(dictionary=dictionary, buffered=buffered)

        try:
            yield cursor
            if autocommit:
                connection.commit()
        except Exception:
            connection.rollback()
            raise
        finally:
            cursor.close()

    @classmethod
    def query(
        cls,
        sql: str,
        params: tuple = (),
        single: bool = False,
        dictionary: bool = True,
        autocommit: bool = True,
    ) -> Any:
        """
        Execute a SQL query and return the results.

        Args:
            sql (str): SQL query string.
            params (tuple): Query parameters for safe substitution (default empty tuple).
            single (bool): Return only the first row if True (default False).
            dictionary (bool): Return rows as dictionaries (default True).
            autocommit (bool): Commit transactions automatically (default True).

        Returns:
            Any: Single row dictionary if `single=True`, list of row dictionaries if `single=False`,
                or None if the query does not produce results.
        """
        with cls.cursor(dictionary=dictionary, autocommit=autocommit) as cur:
            cur.execute(sql, params)

            if not cur.description:
                return None

            return cur.fetchone() if single else cur.fetchall()
