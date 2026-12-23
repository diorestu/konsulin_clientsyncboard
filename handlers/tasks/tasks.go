package tasks

import (
	"fmt"
	"net/http"
	"strings"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	ctx := r.Context()
	view := r.URL.Query().Get("view")
	if view != "list" {
		view = "kanban"
	}
	search := strings.TrimSpace(r.URL.Query().Get("search"))
	clientID := strings.TrimSpace(r.URL.Query().Get("client_id"))
	assignedTo := strings.TrimSpace(r.URL.Query().Get("assigned_to"))
	priority := strings.TrimSpace(r.URL.Query().Get("priority"))

	where := []string{"1=1"}
	args := []any{}
	if search != "" {
		like := "%" + search + "%"
		where = append(where, "(title ilike ? or category ilike ?)")
		args = append(args, like, like)
	}
	if clientID != "" {
		where = append(where, "client_id = ?")
		args = append(args, clientID)
	}
	if assignedTo != "" {
		where = append(where, "assigned_to = ?")
		args = append(args, assignedTo)
	}
	if _, ok := models.TaskPriorities[priority]; ok {
		where = append(where, "priority = ?")
		args = append(args, priority)
	}
	clause := strings.Join(where, " and ")

	rows, err := db.Select[models.Task](ctx, fmt.Sprintf("select * from tasks where %s order by position asc, due_date asc", clause), args...)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}

	clientList, _ := db.Select[models.Client](ctx, "select * from clients order by name asc")
	staffList, _ := db.Select[models.User](ctx, "select * from users where role in ('admin', 'staff') order by name asc")

	return inertia.Render("Tasks/Index", inertia.Props{
		"tasks":      rows,
		"view":       view,
		"clients":    clientList,
		"staffList":  staffList,
		"statuses":   models.TaskStatuses,
		"categories": models.TaskCategories,
		"priorities": models.TaskPriorities,
		"filters": map[string]any{
			"search":      search,
			"client_id":   clientID,
			"assigned_to": assignedTo,
			"priority":    priority,
		},
	})
}

func Store(r *web.Request) *web.Response {
	var body struct {
		ClientID    int64   `json:"client_id"`
		AssignedTo  *int64  `json:"assigned_to"`
		Title       string  `json:"title"`
		Description *string `json:"description"`
		Category    string  `json:"category"`
		Status      string  `json:"status"`
		Priority    string  `json:"priority"`
		TaxPeriod   *string `json:"tax_period"`
		DueDate     *string `json:"due_date"`
	}
	if err := r.BindInto(&body); err != nil || strings.TrimSpace(body.Title) == "" || body.ClientID == 0 {
		return web.JSON(map[string]string{"error": "Judul dan klien wajib diisi"}).WithStatus(http.StatusUnprocessableEntity)
	}
	if _, ok := models.TaskStatuses[body.Status]; !ok {
		body.Status = "todo"
	}
	if _, ok := models.TaskPriorities[body.Priority]; !ok {
		body.Priority = "medium"
	}
	if body.Category == "" {
		body.Category = "Pembukuan"
	}

	now := time.Now().UTC()
	var completedAt *time.Time
	if body.Status == "done" {
		completedAt = &now
	}

	_, err := db.Exec(r.Context(), `
		insert into tasks (client_id, assigned_to, title, description, category, status, priority, tax_period, due_date, position, completed_at, created_at, updated_at)
		values (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
	`, body.ClientID, body.AssignedTo, body.Title, body.Description, body.Category, body.Status, body.Priority, body.TaxPeriod, body.DueDate, completedAt, now, now)
	if err != nil {
		return web.JSON(map[string]string{"error": err.Error()}).WithStatus(http.StatusInternalServerError)
	}

	return web.Redirect("/tasks")
}

func Move(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Abort(http.StatusBadRequest)
	}
	var body struct {
		Status   string `json:"status"`
		Position int    `json:"position"`
	}
	if err := r.BindInto(&body); err != nil {
		return web.Abort(http.StatusUnprocessableEntity)
	}
	if _, ok := models.TaskStatuses[body.Status]; !ok {
		return web.JSON(map[string]string{"error": "Status tidak valid"}).WithStatus(http.StatusUnprocessableEntity)
	}

	now := time.Now().UTC()
	var completedAt any
	if body.Status == "done" {
		completedAt = now
	}

	_, err = db.Exec(r.Context(), `
		update tasks set status = ?, position = ?, completed_at = ?, updated_at = ? where id = ?
	`, body.Status, body.Position, completedAt, now, id)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}

	return web.Redirect("/tasks")
}

func Destroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Abort(http.StatusBadRequest)
	}
	if _, err := db.Exec(r.Context(), "delete from tasks where id = ?", id); err != nil {
		return web.Abort(http.StatusInternalServerError)
	}
	return web.Redirect("/tasks")
}

func StoreComment(r *web.Request) *web.Response {
	id, _ := r.PathInt("id")
	var body struct {
		Body string `json:"body"`
	}
	if err := r.BindInto(&body); err != nil || strings.TrimSpace(body.Body) == "" {
		return web.JSON(map[string]string{"error": "Komentar tidak boleh kosong"}).WithStatus(http.StatusUnprocessableEntity)
	}
	user := models.CurrentUser(r.Context())
	var userID int64 = 1
	if user != nil {
		userID = user.ID
	}
	now := time.Now().UTC()
	_, err := db.Exec(r.Context(), "insert into task_comments (task_id, user_id, body, created_at, updated_at) values (?, ?, ?, ?, ?)", id, userID, body.Body, now, now)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}
	return web.Redirect("/tasks")
}
