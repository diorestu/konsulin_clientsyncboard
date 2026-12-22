package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addUserRoleColumns(ctx context.Context) error {
	return schema.Alter(ctx, "users", func(table *schema.Blueprint) {
		table.String("role").Default("staff")
		table.String("phone").Nullable()
		table.String("avatar").Nullable()
	})
}

func createClientsTable(ctx context.Context) error {
	return schema.Create(ctx, "clients", func(table *schema.Blueprint) {
		table.ID()
		table.String("name").Index()
		table.String("entity_type").Default("badan")
		table.String("npwp").Nullable().Index()
		table.String("tax_status").Default("pkp")
		table.String("pic_name").Nullable()
		table.String("email").Nullable()
		table.String("phone").Nullable()
		table.Text("address").Nullable()
		table.ForeignID("assigned_staff_id").Nullable().References("users", "id").NullOnDelete()
		table.Boolean("is_active").Default(true)
		table.Text("notes").Nullable()
		table.Timestamps()
	})
}

func createTasksTable(ctx context.Context) error {
	return schema.Create(ctx, "tasks", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("client_id").Constrained().CascadeOnDelete()
		table.ForeignID("assigned_to").Nullable().References("users", "id").NullOnDelete()
		table.ForeignID("created_by").Nullable().References("users", "id").NullOnDelete()
		table.String("title")
		table.Text("description").Nullable()
		table.String("category").Default("Pembukuan")
		table.String("status").Default("todo").Index()
		table.String("priority").Default("medium")
		table.String("tax_period").Nullable()
		table.Timestamp("due_date").Nullable().Index()
		table.Integer("position").Default(0)
		table.Timestamp("completed_at").Nullable()
		table.Timestamps()
	})
}

func createTaskDetailsTables(ctx context.Context) error {
	if err := schema.Create(ctx, "task_subtasks", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("task_id").Constrained().CascadeOnDelete()
		table.String("title")
		table.Boolean("is_completed").Default(false)
		table.Integer("position").Default(0)
		table.Timestamps()
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "task_comments", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("task_id").Constrained().CascadeOnDelete()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.Text("body")
		table.Timestamps()
	}); err != nil {
		return err
	}

	return schema.Create(ctx, "task_attachments", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("task_id").Constrained().CascadeOnDelete()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.String("original_name")
		table.String("path")
		table.String("mime_type").Nullable()
		table.BigInteger("size").Default(0)
		table.Timestamps()
	})
}

func createTaxReportsAndLogsTables(ctx context.Context) error {
	if err := schema.Create(ctx, "tax_reports", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("client_id").Constrained().CascadeOnDelete()
		table.ForeignID("handled_by").Nullable().References("users", "id").NullOnDelete()
		table.String("tax_type")
		table.Integer("tax_period_month")
		table.Integer("tax_period_year")
		table.String("payment_status").Default("belum_setor")
		table.String("filing_status").Default("belum_lapor").Index()
		table.String("ntpn").Nullable()
		table.String("bpe_number").Nullable()
		table.Timestamp("due_date").Nullable()
		table.Timestamp("filed_at").Nullable()
		table.Text("notes").Nullable()
		table.Timestamps()
	}); err != nil {
		return err
	}

	return schema.Create(ctx, "activity_logs", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Nullable().References("users", "id").NullOnDelete()
		table.String("action")
		table.String("subject_type").Nullable()
		table.BigInteger("subject_id").Nullable()
		table.Text("description")
		table.Timestamps()
	})
}
