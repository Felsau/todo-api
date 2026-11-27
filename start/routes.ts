import Route from '@ioc:Adonis/Core/Route'

// Liveness probe for the host; does not touch the database
Route.get('/health', () => ({ status: 'ok' }))

Route.get('/todos', 'TodosController.index')
Route.post('/todos', 'TodosController.store')
// Must be registered before '/todos/:id' so "completed" is not read as an id
Route.delete('/todos/completed', 'TodosController.destroyCompleted')
Route.get('/todos/:id', 'TodosController.show')
Route.patch('/todos/:id', 'TodosController.update')
Route.delete('/todos/:id', 'TodosController.destroy')
