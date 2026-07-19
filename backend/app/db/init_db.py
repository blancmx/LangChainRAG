"""数据库初始化：创建管理员用户和表"""
import asyncio
from sqlalchemy import select
from app.db.session import init_db, async_session_factory
from app.models.user import User
from app.core.security import get_password_hash


async def create_admin_user():
    """创建默认管理员用户"""
    async with async_session_factory() as session:
        result = await session.execute(select(User).where(User.username == "admin"))
        admin = result.scalar_one_or_none()
        if not admin:
            admin = User(
                username="admin",
                hashed_password=get_password_hash("123456"),
                role="admin",
                is_active=True,
            )
            session.add(admin)
            await session.commit()
            print("[OK] 管理员用户已创建: admin / 123456")
        else:
            print("[INFO] 管理员用户已存在, 跳过创建")
        return admin


async def main():
    print("[INFO] 正在初始化数据库...")
    await init_db()
    await create_admin_user()
    print("[OK] 数据库初始化完成")


if __name__ == "__main__":
    asyncio.run(main())
