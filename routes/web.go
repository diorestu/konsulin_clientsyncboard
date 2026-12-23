package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/auth"
	"app/handlers/calendar"
	"app/handlers/clients"
	"app/handlers/dashboard"
	"app/handlers/reports"
	"app/handlers/services"
	"app/handlers/tasks"
	"app/handlers/users"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", func(r *web.Request) *web.Response {
		return web.Redirect("/login")
	})

	route.Get("/login", auth.ShowLogin)
	route.Post("/login", auth.Login)
	route.Post("/logout", auth.Logout)

	route.Get("/dashboard", dashboard.Index)

	// Master Klien
	route.Get("/clients", clients.Index)
	route.Post("/clients", clients.Store)
	route.Put("/clients/{id}", clients.Update)
	route.Delete("/clients/{id}", clients.Destroy)

	// Master Layanan
	route.Get("/services", services.Index)
	route.Post("/services", services.Store)
	route.Put("/services/{id}", services.Update)
	route.Delete("/services/{id}", services.Destroy)

	// Kanban & List Tugas
	route.Get("/tasks", tasks.Index)
	route.Post("/tasks", tasks.Store)
	route.Patch("/tasks/{id}/move", tasks.Move)
	route.Delete("/tasks/{id}", tasks.Destroy)
	route.Post("/tasks/{id}/comments", tasks.StoreComment)

	// Kalender & Laporan Pajak
	route.Get("/calendar", calendar.Index)
	route.Get("/reports", reports.Index)
	route.Post("/reports", reports.Store)
	route.Delete("/reports/{id}", reports.Destroy)

	// Manajemen User
	route.Get("/users", users.Index)
	route.Post("/users", users.Store)
	route.Delete("/users/{id}", users.Destroy)

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
