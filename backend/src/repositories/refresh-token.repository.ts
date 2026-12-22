import pool from "../config/db";

interface RefreshTokenRecord {
  user_id: number;
  expires_at: Date;
}

interface SessionUser {
  id: number;
  role: string;
}

// CREATE REFRESH TOKEN
export const create = async (
  userId: number,
  tokenHash: string,
  expiresAt: Date,
): Promise<void> => {
  await pool.query(
    `
    INSERT INTO refresh_tokens (
      user_id,
      token_hash,
      expires_at
    )
    VALUES ($1, $2, $3)
    `,
    [userId, tokenHash, expiresAt],
  );
};

// ROTATE REFRESH TOKEN
export const rotate = async (oldTokenHash: string, newTokenHash: string) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // REVOKE EXISTING VALID TOKEN
    const result = await client.query<RefreshTokenRecord>(
      `
      UPDATE refresh_tokens
      SET revoked_at = CURRENT_TIMESTAMP
      WHERE token_hash = $1
        AND revoked_at IS NULL
        AND expires_at > CURRENT_TIMESTAMP
      RETURNING user_id, expires_at
      `,
      [oldTokenHash],
    );

    const session = result.rows[0];

    if (!session) {
      await client.query("ROLLBACK");
      return null;
    }

    // RETRIEVE CURRENT USER DETAILS
    const userResult = await client.query<SessionUser>(
      `
      SELECT id, role
      FROM users
      WHERE id = $1
      `,
      [session.user_id],
    );

    const user = userResult.rows[0];

    if (!user) {
      await client.query("ROLLBACK");
      return null;
    }

    // CREATE REPLACEMENT TOKEN
    await client.query(
      `
      INSERT INTO refresh_tokens (
        user_id,
        token_hash,
        expires_at
      )
      VALUES ($1, $2, $3)
      `,
      [session.user_id, newTokenHash, session.expires_at],
    );

    await client.query("COMMIT");

    return {
      user,
      expiresAt: session.expires_at,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// REVOKE TOKEN DURING LOGOUT
export const revoke = async (tokenHash: string): Promise<void> => {
  await pool.query(
    `
    UPDATE refresh_tokens
    SET revoked_at = CURRENT_TIMESTAMP
    WHERE token_hash = $1
      AND revoked_at IS NULL
    `,
    [tokenHash],
  );
};
