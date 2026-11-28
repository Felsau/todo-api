import type { ApplicationContract } from '@ioc:Adonis/Core/Application'

export default class AppProvider {
  constructor (protected app: ApplicationContract) {
  }

  public register () {
    // Register your own bindings
  }

  public async boot () {
    // IoC container is ready
  }

  public async ready () {
    // App is ready. A server start (including a wake from sleep) restores the demo list if empty.
    if (this.app.environment === 'web') {
      const { reseedIfEmpty } = await import('App/Services/DemoData')
      await reseedIfEmpty()
    }
  }

  public async shutdown () {
    // Cleanup, since app is going down
  }
}
