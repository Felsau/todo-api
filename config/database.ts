import { types } from 'pg'
import Env from '@ioc:Adonis/Core/Env'
import type { DatabaseConfig } from '@ioc:Adonis/Lucid/Database'

// Return DATE columns (OID 1082) as plain YYYY-MM-DD strings: no timezone shift
types.setTypeParser(1082, (value: string) => value)

const databaseConfig: DatabaseConfig = {
  connection: Env.get('DB_CONNECTION'),

  connections: {
    pg: {
      client: 'pg',
      connection: {
        host: Env.get('PG_HOST'),
        port: Env.get('PG_PORT'),
        user: Env.get('PG_USER'),
        password: Env.get('PG_PASSWORD', ''),
        database: Env.get('PG_DB_NAME'),
        // Hosted databases such as Neon require TLS; local Docker does not
        ssl: Env.get('PG_SSL', false) ? { rejectUnauthorized: true } : false,
      },
      migrations: {
        naturalSort: true,
      },
      healthCheck: false,
      debug: false,
    },
  },
}

export default databaseConfig
