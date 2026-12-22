package dashboard

import (
	"net/http"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/models"
)

type StatusCount struct {
	Status string `json:"status"`
	Label  string `json:"label"`
	Total  int    `json:"total"`
}

type StaffWorkload struct {
	Name  string `json:"name"`
	Tasks int    `json:"tasks"`
}

type ComplianceSlice struct {
	Name  string `json:"name"`
	Value int    `json:"value"`
	Color string `json:"color"`
}

func Index(r *web.Request) *web.Response {
	ctx := r.Context()
	now := time.Now().UTC()
	nextWeek := now.AddDate(0, 0, 7)

	activeClients, _ := db.SelectOne[struct{ Count int }](ctx, "select count(*) as count from clients where is_active = ?", true)
	inProgressTasks, _ := db.SelectOne[struct{ Count int }](ctx, "select count(*) as count from tasks where status != ?", "done")
	dueSoonTasks, _ := db.SelectOne[struct{ Count int }](ctx, "select count(*) as count from tasks where status != ? and due_date >= ? and due_date <= ?", "done", now.Format("2006-01-02"), nextWeek.Format("2006-01-02"))
	filedReports, _ := db.SelectOne[struct{ Count int }](ctx, "select count(*) as count from tax_reports where tax_period_month = ? and tax_period_year = ? and filing_status != ?", int(now.Month()), now.Year(), "belum_lapor")
	unfiledReports, _ := db.SelectOne[struct{ Count int }](ctx, "select count(*) as count from tax_reports where tax_period_month = ? and tax_period_year = ? and filing_status = ?", int(now.Month()), now.Year(), "belum_lapor")

	rawStatus, _ := db.Select[struct {
		Status string `json:"status"`
		Total  int    `json:"total"`
	}](ctx, "select status, count(*) as total from tasks group by status")

	statusMap := map[string]int{}
	for _, s := range rawStatus {
		statusMap[s.Status] = s.Total
	}
	order := []string{"todo", "waiting_docs", "in_progress", "review", "done"}
	tasksByStatus := make([]StatusCount, 0, len(order))
	for _, k := range order {
		tasksByStatus = append(tasksByStatus, StatusCount{
			Status: k,
			Label:  models.TaskStatuses[k],
			Total:  statusMap[k],
		})
	}

	workload, _ := db.Select[StaffWorkload](ctx, `
		select u.name, count(t.id) as tasks
		from users u
		left join tasks t on t.assigned_to = u.id and t.status != 'done'
		group by u.id, u.name
		order by u.name
	`)

	rawCompliance, _ := db.Select[struct {
		FilingStatus string `json:"filing_status"`
		Total        int    `json:"total"`
	}](ctx, "select filing_status, count(*) as total from tax_reports where tax_period_month = ? and tax_period_year = ? group by filing_status", int(now.Month()), now.Year())

	compMap := map[string]int{}
	for _, c := range rawCompliance {
		compMap[c.FilingStatus] = c.Total
	}
	taxCompliance := []ComplianceSlice{
		{Name: "Tepat Waktu", Value: compMap["tepat_waktu"], Color: "#16a34a"},
		{Name: "Terlambat", Value: compMap["terlambat"], Color: "#dc2626"},
		{Name: "Belum Lapor", Value: compMap["belum_lapor"], Color: "#d97706"},
	}

	upcoming, _ := db.Select[models.Task](ctx, "select * from tasks where status != ? and due_date is not null order by due_date asc limit 5", "done")
	activities, _ := db.Select[models.ActivityLog](ctx, "select * from activity_logs order by created_at desc limit 6")

	return inertia.Render("Dashboard", inertia.Props{
		"kpis": map[string]int{
			"active_clients":    activeClients.Count,
			"in_progress_tasks": inProgressTasks.Count,
			"due_soon_tasks":    dueSoonTasks.Count,
			"reports_filed":     filedReports.Count,
			"reports_unfiled":   unfiledReports.Count,
		},
		"tasksByStatus":      tasksByStatus,
		"workloadByStaff":    workload,
		"taxCompliance":      taxCompliance,
		"upcomingDeadlines":  upcoming,
		"recentActivities":   activities,
		"currentPeriodLabel": now.Format("January 2006"),
	})
}

func Health(r *web.Request) *web.Response {
	return web.JSON(map[string]string{"status": "ok"}).WithStatus(http.StatusOK)
}
