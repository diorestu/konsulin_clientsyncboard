package users

import (
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	ctx := r.Context()
	search := strings.TrimSpace(r.URL.Query().Get("search"))
	perPage := 10
	if v, err := strconv.Atoi(r.URL.Query().Get("per_page")); err == nil && (v == 10 || v == 25 || v == 50) {
		perPage = v
	}
	page := 1
	if v, err := strconv.Atoi(r.URL.Query().Get("page")); err == nil && v >= 1 {
		page = v
	}
	offset := (page - 1) * perPage

	where := "1=1"
	args := []any{}
	if search != "" {
		like := "%" + search + "%"
		where = "(name ilike ? or email ilike ? or role ilike ?)"
		args = append(args, like, like, like)
	}

	countRes, _ := db.SelectOne[struct{ Count int }](ctx, "select count(*) as count from users where "+where, args...)
	queryArgs := append(append([]any{}, args...), perPage, offset)
	rows, err := db.Select[models.User](ctx, fmt.Sprintf("select * from users where %s order by name asc limit ? offset ?", where), queryArgs...)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}

	lastPage := max(1, (countRes.Count+perPage-1)/perPage)
	return inertia.Render("Users/Index", inertia.Props{
		"users": map[string]any{
			"data":         rows,
			"current_page": page,
			"last_page":    lastPage,
			"per_page":     perPage,
			"total":        countRes.Count,
		},
		"filters": map[string]any{
			"search":   search,
			"per_page": perPage,
		},
	})
}

func Store(r *web.Request) *web.Response {
	var body struct {
		Name     string  `json:"name"`
		Email    string  `json:"email"`
		Role     string  `json:"role"`
		Phone    *string `json:"phone"`
		Password string  `json:"password"`
	}
	if err := r.BindInto(&body); err != nil || body.Name == "" || body.Email == "" || len(body.Password) < 8 {
		return web.JSON(map[string]string{"error": "Nama, email, dan password (min 8 karakter) wajib diisi"}).WithStatus(http.StatusUnprocessableEntity)
	}
	if body.Role != "admin" && body.Role != "staff" && body.Role != "client" {
		body.Role = "staff"
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(body.Password), bcrypt.DefaultCost)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}

	now := time.Now().UTC()
	_, err = db.Exec(r.Context(), `
		insert into users (name, email, role, phone, password, email_verified_at, created_at, updated_at)
		values (?, ?, ?, ?, ?, ?, ?, ?)
	`, body.Name, body.Email, body.Role, body.Phone, string(hash), now, now, now)
	if err != nil {
		return web.JSON(map[string]string{"error": err.Error()}).WithStatus(http.StatusInternalServerError)
	}

	return web.Redirect("/users")
}

func Destroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Abort(http.StatusBadRequest)
	}
	if _, err := db.Exec(r.Context(), "delete from users where id = ?", id); err != nil {
		return web.Abort(http.StatusInternalServerError)
	}
	return web.Redirect("/users")
}
