package models

import "time"

type Client struct {
	ID              int64     `json:"id"`
	Name            string    `json:"name"`
	EntityType      string    `json:"entity_type"`
	NPWP            *string   `json:"npwp"`
	TaxStatus       string    `json:"tax_status"`
	PICName         *string   `json:"pic_name"`
	Email           *string   `json:"email"`
	Phone           *string   `json:"phone"`
	Address         *string   `json:"address"`
	AssignedStaffID *int64    `json:"assigned_staff_id"`
	IsActive        bool      `json:"is_active"`
	Notes           *string   `json:"notes"`
	ActiveServices  *string   `json:"active_services"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

type Task struct {
	ID          int64      `json:"id"`
	ClientID    int64      `json:"client_id"`
	AssignedTo  *int64     `json:"assigned_to"`
	CreatedBy   *int64     `json:"created_by"`
	Title       string     `json:"title"`
	Description *string    `json:"description"`
	Category    string     `json:"category"`
	Status      string     `json:"status"`
	Priority    string     `json:"priority"`
	TaxPeriod   *string    `json:"tax_period"`
	DueDate     *time.Time `json:"due_date"`
	Position    int        `json:"position"`
	CompletedAt *time.Time `json:"completed_at"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

var TaskStatuses = map[string]string{
	"todo":         "To Do",
	"waiting_docs": "Menunggu Dokumen Klien",
	"in_progress":  "In Progress",
	"review":       "Review Partner",
	"done":         "Done / Dilaporkan",
}

var TaskCategories = []string{
	"Pembukuan",
	"PPN",
	"PPh 21",
	"PPh 23",
	"PPh 25",
	"PPh Badan",
	"SPT Tahunan",
	"Audit",
	"Konsultasi",
}

var TaskPriorities = map[string]string{
	"low":    "Rendah",
	"medium": "Sedang",
	"high":   "Tinggi",
	"urgent": "Mendesak",
}

type TaskSubtask struct {
	ID          int64     `json:"id"`
	TaskID      int64     `json:"task_id"`
	Title       string    `json:"title"`
	IsCompleted bool      `json:"is_completed"`
	Position    int       `json:"position"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type TaskComment struct {
	ID        int64     `json:"id"`
	TaskID    int64     `json:"task_id"`
	UserID    int64     `json:"user_id"`
	Body      string    `json:"body"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type TaskAttachment struct {
	ID           int64     `json:"id"`
	TaskID       int64     `json:"task_id"`
	UserID       int64     `json:"user_id"`
	OriginalName string    `json:"original_name"`
	Path         string    `json:"path"`
	MimeType     *string   `json:"mime_type"`
	Size         int64     `json:"size"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type TaxReport struct {
	ID             int64      `json:"id"`
	ClientID       int64      `json:"client_id"`
	HandledBy      *int64     `json:"handled_by"`
	TaxType        string     `json:"tax_type"`
	TaxPeriodMonth int        `json:"tax_period_month"`
	TaxPeriodYear  int        `json:"tax_period_year"`
	PaymentStatus  string     `json:"payment_status"`
	FilingStatus   string     `json:"filing_status"`
	NTPN           *string    `json:"ntpn"`
	BPENumber      *string    `json:"bpe_number"`
	DueDate        *time.Time `json:"due_date"`
	FiledAt        *time.Time `json:"filed_at"`
	Notes          *string    `json:"notes"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type ActivityLog struct {
	ID          int64     `json:"id"`
	UserID      *int64    `json:"user_id"`
	Action      string    `json:"action"`
	SubjectType *string   `json:"subject_type"`
	SubjectID   *int64    `json:"subject_id"`
	Description string    `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type Service struct {
	ID          int64     `json:"id"`
	Code        *string   `json:"code"`
	Name        string    `json:"name"`
	Category    string    `json:"category"`
	Description *string   `json:"description"`
	BasePrice   int64     `json:"base_price"`
	IsActive    bool      `json:"is_active"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}
