import { createConnection, RowDataPacket } from 'mysql2/promise';

interface DbConnection {
  execute<T>(sql: string, params?: unknown[]): Promise<[T, unknown]>;
  end(): Promise<void>;
}

export interface DbEnvConfig {
  DB_HOST?: string;
  DB_PORT?: number;
  DB_NAME?: string;
  DB_USER?: string;
  DB_PASSWORD?: string;
}

function getConnectionConfig(env: DbEnvConfig) {
  return {
    host: env.DB_HOST || 'localhost',
    port: Number(env.DB_PORT || 3306),
    database: env.DB_NAME || 'mlds',
    user: env.DB_USER || 'mlds',
    password: env.DB_PASSWORD ?? 'password'
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function querySingleFieldWithRetry(
  env: DbEnvConfig,
  sql: string,
  params: unknown[],
  field: string,
  retries = 8,
  delayMs = 500
): Promise<string> {
  const connection = (await createConnection(getConnectionConfig(env))) as unknown as DbConnection;
  try {
    for (let attempt = 1; attempt <= retries; attempt++) {
      const [rows] = await connection.execute<RowDataPacket[]>(sql, params);
      const value = rows?.[0]?.[field];
      if (value) {
        return String(value);
      }
      if (attempt < retries) {
        await sleep(delayMs);
      }
    }
    throw new Error(`No "${field}" found after ${retries} attempts for params: ${JSON.stringify(params)}`);
  } finally {
    await connection.end();
  }
}

export async function getActivationKey(env: DbEnvConfig, email: string): Promise<string> {
  const sql = `
    SELECT activation_key
    FROM \`user\`
    WHERE email = ? AND inactive_at IS NULL
    ORDER BY user_id DESC
    LIMIT 1
  `;
  return querySingleFieldWithRetry(env, sql, [email], 'activation_key');
}

export async function getResetToken(env: DbEnvConfig, email: string): Promise<string> {
  const sql = `
    SELECT prt.password_reset_token_id
    FROM password_reset_token prt
    INNER JOIN \`user\` u ON prt.user_id = u.user_id
    WHERE u.email = ? AND u.inactive_at IS NULL
    ORDER BY prt.created DESC
    LIMIT 1
  `;
  return querySingleFieldWithRetry(env, sql, [email], 'password_reset_token_id');
}

export async function cleanupTestUser(env: DbEnvConfig, email: string): Promise<boolean> {
  if (!email.startsWith('cypress.')) {
    throw new Error(`Refusing to clean up non-Cypress user: ${email}`);
  }

  const connection = (await createConnection(getConnectionConfig(env))) as unknown as DbConnection;
  try {
    const [users] = await connection.execute<RowDataPacket[]>(
      'SELECT user_id FROM `user` WHERE email = ?',
      [email]
    );
    if (!users.length) {
      return false;
    }

    const userIds = users.map((u) => u.user_id);
    const placeholders = userIds.map(() => '?').join(',');

    await connection.execute(
      `DELETE FROM password_reset_token WHERE user_id IN (${placeholders})`,
      userIds
    );
    await connection.execute(
      `DELETE FROM user_authority WHERE user_id IN (${placeholders})`,
      userIds
    );
    await connection.execute(
      `DELETE FROM persistent_token WHERE user_id IN (${placeholders})`,
      userIds
    );
    await connection.execute(`DELETE FROM \`user\` WHERE user_id IN (${placeholders})`, userIds);
    return true;
  } finally {
    await connection.end();
  }
}
