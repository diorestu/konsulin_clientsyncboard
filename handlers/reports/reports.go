package reports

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
	filingStatus := strings.TrimSpace(r.URL.Query().Get("filing_status"))
	year, err := strconv.Atoi(r.URL.Query().Get("year"))
	if err != nil || year == 0 {
		year = time.Now().Year()
	}
	perPage := 10
	if v, err := strconv.Atoi(r.URL.Query().Get("per_page")); err == nil && (v == 10 || v == 25 || v == 50) {
		perPage = v
	}
	page := 1
	if v, err := strconv.Atoi(r.URL.Query().Get("page")); err == nil && v >= 1 {
		page = v
	}
	offset := (page - 1) * perPage

	where := []string{"tax_period_year = ?"}
	args := []any{year}
	if filingStatus == "belum_lapor" || filingStatus == "tepat_waktu" || filingStatus == "terlambat" {
		where = append(where, "filing_status = ?")
		args = append(args, filingStatus)
	}
	if search != "" {
		like := "%" + search + "%"
		where = append(where, "(tax_type ilike ? or coalesce(ntpn, '') ilike ? or coalesce(bpe_number, '') ilike ?)")
		args = append(args, like, like, like)
	}
	clause := strings.Join(where, " and ")

	countRes, _ := db.SelectOne[struct{ Count int }](ctx, "select count(*) as count from tax_reports where "+clause, args...)
	queryArgs := append(append([]any{}, args...), perPage, offset)
	rows, err := db.Select[models.TaxReport](ctx, fmt.Sprintf("select * from tax_reports where %s order by tax_period_month desc, tax_type asc limit ? offset ?", clause), queryArgs...)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}

	clientList, _ := db.Select[models.Client](ctx, "select * from clients order by name asc")

	lastPage := max(1, (countRes.Count+perPage-1)/perPage)
	return inertia.Render("Reports/Index", inertia.Props{
		"reports": map[string]any{
			"data":         rows,
			"current_page": page,
			"last_page":    lastPage,
			"per_page":     perPage,
			"total":        countRes.Count,
		},
		"clients": clientList,
		"filters": map[string]any{
			"search":        search,
			"year":          year,
			"filing_status": filingStatus,
			"per_page":      perPage,
		},
	})
}

func Store(r *web.Request) *web.Response {
	var body struct {
		ClientID       int64   `json:"client_id"`
		HandledBy      *int64  `json:"handled_by"`
		TaxType        string  `json:"tax_type"`
		TaxPeriodMonth int     `json:"tax_period_month"`
		TaxPeriodYear  int     `json:"tax_period_year"`
		PaymentStatus  string  `json:"payment_status"`
		FilingStatus   string  `json:"filing_status"`
		NTPN           *string `json:"ntpn"`
		BPENumber      *string `json:"bpe_number"`
		Notes          *string `json:"notes"`
	}
	if err := r.BindInto(&body); err != nil || body.ClientID == 0 || body.TaxType == "" {
		return web.JSON(map[string]string{"error": "Data laporan pajak tidak lengkap"}).WithStatus(http.StatusUnprocessableEntity)
	}

	now := time.Now().UTC()
	var filedAt *time.Time
	if body.FilingStatus != "belum_lapor" {
		filedAt = &now
	}

	_, err := db.Exec(r.Context(), `
		insert into tax_reports (client_id, handled_by, tax_type, tax_period_month, tax_period_year, payment_status, filing_status, ntpn, bpe_number, filed_at, notes, created_at, updated_at)
		values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`, body.ClientID, body.HandledBy, body.TaxType, body.TaxPeriodMonth, body.TaxPeriodYear, body.PaymentStatus, body.FilingStatus, body.NTPN, body.BPENumber, filedAt, body.Notes, now, now)
	if err != nil {
		return web.JSON(map[string]string{"error": err.Error()}).WithStatus(http.StatusInternalServerError)
	}

	return web.Redirect("/reports")
}

func Destroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")
	if err != nil {
		return web.Abort(http.StatusBadRequest)
	}
	if _, err := db.Exec(r.Context(), "delete from tax_reports where id = ?", id); err != nil {
		return web.Abort(http.StatusInternalServerError)
	}
	return web.Redirect("/reports")
}
