from sqlalchemy import text
from app.database import engine


def main() -> None:
    try:
        with engine.connect() as connection:
            result = connection.execute(text('SELECT current_database(), current_user'))
            database, user = result.one()
            print('Conexion exitosa a PostgreSQL')
            print(f'Base de datos: {database}')
            print(f'Usuario: {user}')
    except Exception as error:
        print(f'Error de conexion: {error}')


if __name__ == '__main__':
    main()
