package services

import (
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	ctx := r.Context()
	search := strings.TrimSpace(r.URL.Query().Get("search"))
	category := strings.TrimSpace(r.URL.Query().Get("category"))
	perPage := 10
	if v, err := strconv.Atoi(r.URL.Query().Get("per_page")); err == nil && (v == 10 || v == 25 || v == 50) {
		perPage = v
	}
	page := 1
	if v, err := strconv.Atoi(r.URL.Query().Get("page")); err == nil && v >= 1 {
		page = v
	}
	offset := (page - 1) * perPage

	where := []string{"1=1"}
	args := []any{}
	if search != "" {
		like := "%" + search + "%"
		where = append(where, "(name ilike ? or coalesce(code, '') ilike ? or coalesce(description, '') ilike ?)")
		args = append(args, like, like, like)
	}
	if category != "" {
		where = append(where, "category = ?")
		args = append(args, category)
	}
	clause := strings.Join(where, " and ")

	countRes, _ := db.SelectOne[struct{ Count int }](ctx, "select count(*) as count from services where "+clause, args...)
	queryArgs := append(append([]any{}, args...), perPage, offset)
	rows, err := db.Select[models.Service](ctx, fmt.Sprintf("select * from services where %s order by name asc limit ? offset ?", clause), queryArgs...)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}

	lastPage := max(1, (countRes.Count+perPage-1)/perPage)
	return inertia.Render("Services/Index", inertia.Props{
		"services": map[string]any{
			"data":         rows,
			"current_page": page,
			"last_page":    lastPage,
			"per_page":     perPage,
			"total":        countRes.Count,
		},
		"filters": map[string]any{
			"search":   search,
			"category": category,
			"per_page": perPage,
		},
	})
}

func Store(r *web.Request) *web.Response {
	var body struct {
		Code        *string `json:"code"`
		Name        string  `json:"name"`
		Category    string  `json:"category"`
		Description *string `json:"description"`
		BasePrice   int64   `json:"base_price"`
		IsActive    bool    `json:"is_active"`
	}
	if err := r.BindInto(&body); err != nil || strings.TrimSpace(body.Name) == "" {
		return web.JSON(map[string]string{"error": "Nama layanan wajib diisi"}).WithStatus(http.StatusUnprocessableEntity)
	}
	if body.Category == "" {
		body.Category = "Perpajakan"
	}

	now := time.Now().UTC()
	_, err := db.Exec(r.Context(), `
		insert into services (code, name, category, description, base_price, is_active, created_at, updated_at)
		values (?, ?, ?, ?, ?, ?, ?, ?)
	`, body.Code, body.Name, body.Category, body.Description, body.BasePrice, body.IsActive, now, now)
	if err != nil {
		return web.JSON(map[string]string{"error": err.Error()}).WithStatus(http.StatusInternalServerError)
	}

	return web.Redirect("/services")
}

func Update(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Abort(http.StatusBadRequest)
	}
	var body struct {
		Code        *string `json:"code"`
		Name        string  `json:"name"`
		Category    string  `json:"category"`
		Description *string `json:"description"`
		BasePrice   int64   `json:"base_price"`
		IsActive    bool    `json:"is_active"`
	}
	if err := r.BindInto(&body); err != nil || strings.TrimSpace(body.Name) == "" {
		return web.JSON(map[string]string{"error": "Nama layanan wajib diisi"}).WithStatus(http.StatusUnprocessableEntity)
	}

	_, err = db.Exec(r.Context(), `
		update services set code = ?, name = ?, category = ?, description = ?, base_price = ?, is_active = ?, updated_at = ?
		where id = ?
	`, body.Code, body.Name, body.Category, body.Description, body.BasePrice, body.IsActive, time.Now().UTC(), id)
	if err != nil {
		return web.JSON(map[string]string{"error": err.Error()}).WithStatus(http.StatusInternalServerError)
	}

	return web.Redirect("/services")
}

func Destroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Abort(http.StatusBadRequest)
	}
	if _, err := db.Exec(r.Context(), "delete from services where id = ?", id); err != nil {
		return web.Abort(http.StatusInternalServerError)
	}
	return web.Redirect("/services")
}
