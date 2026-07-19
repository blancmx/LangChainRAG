"""数据库迁移：为已有表添加新字段

使用 try/except 处理字段已存在的情况（SQLite 的 ALTER TABLE ADD COLUMN 在列已存在时会报错）
在 async 上下文中调用: await migrate()
也可作为脚本运行: python -m app.db.migrate
"""
import asyncio
from sqlalchemy import text
from app.db.session import engine


async def migrate():
    """运行迁移"""
    async with engine.connect() as conn:
        alterations = [
            ("users", "nickname", "VARCHAR(50) DEFAULT ''"),
            ("users", "avatar_url", "VARCHAR(500) DEFAULT ''"),
            ("users", "bio", "TEXT DEFAULT ''"),
            ("conversations", "notes", "TEXT DEFAULT ''"),
        ]
        for table, column, col_type in alterations:
            try:
                await conn.execute(
                    text(f"ALTER TABLE {table} ADD COLUMN {column} {col_type}")
                )
                print(f"[OK] {table}.{column} 添加成功")
            except Exception as e:
                # 列已存在时 SQLite 会报 "duplicate column name"
                if "duplicate column" in str(e).lower():
                    print(f"[SKIP] {table}.{column} 已存在")
                else:
                    print(f"[WARN] {table}.{column}: {e}")
        await conn.commit()
    print("[DONE] 迁移完成")


async def run_migration():
    """在应用启动时运行迁移"""
    try:
        await migrate()
    except Exception as e:
        print(f"[MIGRATE WARN] {e}")


if __name__ == "__main__":
    asyncio.run(migrate())
