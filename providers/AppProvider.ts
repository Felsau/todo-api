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
    // App is ready. A server start (including a wake from sleep) restores the demo list if empty,
    // or moves an untouched demo list's due dates back to today so it never drifts into overdue.
    if (this.app.environment === 'web') {
      const { reseedIfEmpty, refreshDemoDatesDaily } = await import('App/Services/DemoData')
      if (!(await reseedIfEmpty())) await refreshDemoDatesDaily()
    }
  }

  public async shutdown () {
    // Cleanup, since app is going down
  }
}
