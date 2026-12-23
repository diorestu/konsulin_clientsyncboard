package clients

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
	taxStatus := strings.TrimSpace(r.URL.Query().Get("tax_status"))
	perPage := parsePerPage(r.URL.Query().Get("per_page"))
	page := parsePage(r.URL.Query().Get("page"))
	offset := (page - 1) * perPage

	where := []string{"1=1"}
	args := []any{}
	if search != "" {
		like := "%" + search + "%"
		where = append(where, "(name ilike ? or coalesce(npwp, '') ilike ? or coalesce(pic_name, '') ilike ? or coalesce(email, '') ilike ?)")
		args = append(args, like, like, like, like)
	}
	if taxStatus == "pkp" || taxStatus == "non_pkp" {
		where = append(where, "tax_status = ?")
		args = append(args, taxStatus)
	}
	clause := strings.Join(where, " and ")

	countRes, _ := db.SelectOne[struct{ Count int }](ctx, "select count(*) as count from clients where "+clause, args...)
	queryArgs := append(append([]any{}, args...), perPage, offset)
	rows, err := db.Select[models.Client](ctx, fmt.Sprintf(`
		select c.*,
			(select string_agg(distinct t.category, ', ' order by t.category)
			 from tasks t
			 where t.client_id = c.id and t.status != 'done') as active_services
		from clients c
		where %s
		order by c.name asc
		limit ? offset ?
	`, clause), queryArgs...)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}

	staff, _ := db.Select[models.User](ctx, "select * from users where role in ('admin', 'staff') order by name asc")

	lastPage := max(1, (countRes.Count+perPage-1)/perPage)
	return inertia.Render("Clients/Index", inertia.Props{
		"clients": map[string]any{
			"data":         rows,
			"current_page": page,
			"last_page":    lastPage,
			"per_page":     perPage,
			"total":        countRes.Count,
		},
		"staffList": staff,
		"filters": map[string]any{
			"search":     search,
			"tax_status": taxStatus,
			"per_page":   perPage,
		},
	})
}

func Store(r *web.Request) *web.Response {
	var body struct {
		Name            string  `json:"name"`
		EntityType      string  `json:"entity_type"`
		NPWP            *string `json:"npwp"`
		TaxStatus       string  `json:"tax_status"`
		PICName         *string `json:"pic_name"`
		Email           *string `json:"email"`
		Phone           *string `json:"phone"`
		Address         *string `json:"address"`
		AssignedStaffID *int64  `json:"assigned_staff_id"`
		Notes           *string `json:"notes"`
	}
	if err := r.BindInto(&body); err != nil || strings.TrimSpace(body.Name) == "" {
		return web.JSON(map[string]string{"error": "Nama klien wajib diisi"}).WithStatus(http.StatusUnprocessableEntity)
	}
	if body.EntityType == "" {
		body.EntityType = "badan"
	}
	if body.TaxStatus == "" {
		body.TaxStatus = "pkp"
	}

	now := time.Now().UTC()
	_, err := db.Exec(r.Context(), `
		insert into clients (name, entity_type, npwp, tax_status, pic_name, email, phone, address, assigned_staff_id, is_active, notes, created_at, updated_at)
		values (?, ?, ?, ?, ?, ?, ?, ?, ?, true, ?, ?, ?)
	`, body.Name, body.EntityType, body.NPWP, body.TaxStatus, body.PICName, body.Email, body.Phone, body.Address, body.AssignedStaffID, body.Notes, now, now)
	if err != nil {
		return web.JSON(map[string]string{"error": err.Error()}).WithStatus(http.StatusInternalServerError)
	}

	return web.Redirect("/clients")
}

func Update(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Abort(http.StatusBadRequest)
	}
	var body struct {
		Name            string  `json:"name"`
		EntityType      string  `json:"entity_type"`
		NPWP            *string `json:"npwp"`
		TaxStatus       string  `json:"tax_status"`
		PICName         *string `json:"pic_name"`
		Email           *string `json:"email"`
		Phone           *string `json:"phone"`
		Address         *string `json:"address"`
		AssignedStaffID *int64  `json:"assigned_staff_id"`
		IsActive        bool    `json:"is_active"`
		Notes           *string `json:"notes"`
	}
	if err := r.BindInto(&body); err != nil || strings.TrimSpace(body.Name) == "" {
		return web.JSON(map[string]string{"error": "Nama klien wajib diisi"}).WithStatus(http.StatusUnprocessableEntity)
	}

	_, err = db.Exec(r.Context(), `
		update clients set name = ?, entity_type = ?, npwp = ?, tax_status = ?, pic_name = ?, email = ?, phone = ?, address = ?, assigned_staff_id = ?, is_active = ?, notes = ?, updated_at = ?
		where id = ?
	`, body.Name, body.EntityType, body.NPWP, body.TaxStatus, body.PICName, body.Email, body.Phone, body.Address, body.AssignedStaffID, body.IsActive, body.Notes, time.Now().UTC(), id)
	if err != nil {
		return web.JSON(map[string]string{"error": err.Error()}).WithStatus(http.StatusInternalServerError)
	}

	return web.Redirect("/clients")
}

func Destroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Abort(http.StatusBadRequest)
	}
	if _, err := db.Exec(r.Context(), "delete from clients where id = ?", id); err != nil {
		return web.Abort(http.StatusInternalServerError)
	}
	return web.Redirect("/clients")
}

func parsePerPage(raw string) int {
	v, err := strconv.Atoi(raw)
	if err == nil && (v == 10 || v == 25 || v == 50) {
		return v
	}
	return 10
}

func parsePage(raw string) int {
	v, err := strconv.Atoi(raw)
	if err == nil && v >= 1 {
		return v
	}
	return 1
}
