package seeders

import (
	"context"
	"time"

	"golang.org/x/crypto/bcrypt"

	laravel "go.laravel.com"
	"go.laravel.com/db"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database, WithoutEvents: true},
}

func database(ctx context.Context) error {
	now := time.Now().UTC()
	hashBytes, err := bcrypt.GenerateFromPassword([]byte("password"), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	hash := string(hashBytes)

	users := []struct {
		name, email, role, phone string
	}{
		{"Hendra Wijaya, S.E., BKP", "admin@syncboard.id", "admin", "0812-3456-7890"},
		{"Budi Santoso", "budi@syncboard.id", "staff", "0813-1111-2222"},
		{"Siti Rahma", "siti@syncboard.id", "staff", "0813-3333-4444"},
		{"Andi Pratama", "andi@syncboard.id", "staff", "0813-5555-6666"},
	}

	var staffIDs []int64
	for _, u := range users {
		row, err := db.SelectOne[struct{ ID int64 }](ctx, `
			insert into users (name, email, role, phone, password, email_verified_at, created_at, updated_at)
			values (?, ?, ?, ?, ?, ?, ?, ?)
			on conflict (email) do update set password = excluded.password, role = excluded.role, updated_at = excluded.updated_at
			returning id
		`, u.name, u.email, u.role, u.phone, hash, now, now, now)
		if err != nil {
			return err
		}
		if u.role == "staff" {
			staffIDs = append(staffIDs, row.ID)
		}
	}

	clientCount, _ := db.SelectOne[struct{ Count int }](ctx, "select count(*) as count from clients")
	if clientCount.Count > 0 {
		return nil
	}

	clients := []struct {
		name, entityType, npwp, taxStatus, pic, email, phone string
	}{
		{"PT Nusantara Teknologi Mandiri", "badan", "01.234.567.8-011.000", "pkp", "Rina Kusuma", "finance@nusantaratech.co.id", "021-5550101"},
		{"CV Karya Maju Sejahtera", "badan", "02.345.678.9-012.000", "pkp", "Dedi Hermawan", "akuntansi@karyamaju.id", "021-5550102"},
		{"PT Sinar Abadi Logistik", "badan", "03.456.789.0-013.000", "pkp", "Lestari Putri", "tax@sinarabadi.co.id", "031-7770201"},
		{"CV Mitra Digital Kreatif", "badan", "05.678.901.2-015.000", "non_pkp", "Maya Sari", "admin@mitradigital.id", "0274-5550401"},
		{"dr. Arman Hakim", "op", "06.789.012.3-016.000", "non_pkp", "dr. Arman Hakim", "arman.hakim@klinik.id", "0812-8888-9999"},
	}

	var clientIDs []int64
	for i, c := range clients {
		staffID := staffIDs[i%len(staffIDs)]
		row, err := db.SelectOne[struct{ ID int64 }](ctx, `
			insert into clients (name, entity_type, npwp, tax_status, pic_name, email, phone, assigned_staff_id, is_active, created_at, updated_at)
			values (?, ?, ?, ?, ?, ?, ?, ?, true, ?, ?)
			returning id
		`, c.name, c.entityType, c.npwp, c.taxStatus, c.pic, c.email, c.phone, staffID, now, now)
		if err != nil {
			return err
		}
		clientIDs = append(clientIDs, row.ID)
	}

	tasks := []struct {
		title, category, status, priority string
		days                              int
	}{
		{"Rekonsiliasi Faktur Pajak PPN", "PPN", "todo", "high", 4},
		{"Perhitungan & Setor PPh 21", "PPh 21", "in_progress", "urgent", 2},
		{"Pengumpulan Rekening Koran", "Pembukuan", "waiting_docs", "high", 3},
		{"Review Pembukuan Bulanan", "Pembukuan", "review", "medium", 7},
		{"Pelaporan SPT Masa PPh 23", "PPh 23", "done", "medium", -3},
	}

	for i, t := range tasks {
		clientID := clientIDs[i%len(clientIDs)]
		staffID := staffIDs[i%len(staffIDs)]
		due := now.AddDate(0, 0, t.days)
		var completedAt *time.Time
		if t.status == "done" {
			completedAt = &now
		}
		if _, err := db.Exec(ctx, `
			insert into tasks (client_id, assigned_to, title, category, status, priority, tax_period, due_date, position, completed_at, created_at, updated_at)
			values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`, clientID, staffID, t.title, t.category, t.status, t.priority, now.Format("2006-01"), due, i, completedAt, now, now); err != nil {
			return err
		}
	}

	_, err = db.Exec(ctx, `
		insert into tax_reports (client_id, handled_by, tax_type, tax_period_month, tax_period_year, payment_status, filing_status, ntpn, bpe_number, due_date, created_at, updated_at)
		values (?, ?, 'PPN', ?, ?, 'sudah_setor', 'tepat_waktu', 'ABC1234567890XYZ', 'BPE-202612-0001', ?, ?, ?)
	`, clientIDs[0], staffIDs[0], int(now.Month()), now.Year(), now, now, now)
	if err != nil {
		return err
	}

	_, err = db.Exec(ctx, `
		insert into activity_logs (action, description, created_at, updated_at)
		values ('system_init', 'Inisialisasi data awal Client Sync Board', ?, ?)
	`, now, now)

	return err
}
