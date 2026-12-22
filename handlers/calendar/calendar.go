package calendar

import (
	"fmt"
	"strconv"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/models"
)

type StandardDeadline struct {
	Date     string `json:"date"`
	Title    string `json:"title"`
	Category string `json:"category"`
}

func Index(r *web.Request) *web.Response {
	now := time.Now().UTC()
	year, err := strconv.Atoi(r.URL.Query().Get("year"))
	if err != nil || year == 0 {
		year = now.Year()
	}
	month, err := strconv.Atoi(r.URL.Query().Get("month"))
	if err != nil || month < 1 || month > 12 {
		month = int(now.Month())
	}

	start := time.Date(year, time.Month(month), 1, 0, 0, 0, 0, time.UTC)
	end := start.AddDate(0, 1, -1)

	deadlines := []StandardDeadline{
		{Date: fmt.Sprintf("%04d-%02d-10", year, month), Title: "Setor PPh 21 / 23 / 26", Category: "Setor"},
		{Date: fmt.Sprintf("%04d-%02d-15", year, month), Title: "Setor PPh 25 & PPh Final UMKM", Category: "Setor"},
		{Date: fmt.Sprintf("%04d-%02d-20", year, month), Title: "Lapor SPT Masa PPh 21 / 23", Category: "Lapor"},
		{Date: end.Format("2006-01-02"), Title: "Setor & Lapor SPT Masa PPN", Category: "Setor & Lapor"},
	}
	if month == 3 {
		deadlines = append(deadlines, StandardDeadline{Date: fmt.Sprintf("%04d-03-31", year), Title: "Batas SPT Tahunan OP", Category: "Tahunan"})
	}
	if month == 4 {
		deadlines = append(deadlines, StandardDeadline{Date: fmt.Sprintf("%04d-04-30", year), Title: "Batas SPT Tahunan Badan", Category: "Tahunan"})
	}

	tasks, _ := db.Select[models.Task](r.Context(), "select * from tasks where due_date >= ? and due_date <= ? order by due_date asc", start.Format("2006-01-02"), end.Format("2006-01-02"))

	return inertia.Render("Calendar/Index", inertia.Props{
		"year":              year,
		"month":             month,
		"monthLabel":        start.Format("January 2006"),
		"standardDeadlines": deadlines,
		"tasks":             tasks,
	})
}
