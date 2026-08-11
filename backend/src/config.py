from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file='.env',
        env_file_encoding='utf-8',
        extra='forbid',
    )

    DATABASE_URL: str
    JWT_SECRET_KEY: str
    SENDGRID_API_KEY: str
    SENDGRID_FROM_EMAIL: str


settings = Settings()  # Will validate env vars on startup
