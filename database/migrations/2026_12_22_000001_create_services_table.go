package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createServicesTable(ctx context.Context) error {
	return schema.Create(ctx, "services", func(table *schema.Blueprint) {
		table.ID()
		table.String("code").Nullable().Unique()
		table.String("name").Index()
		table.String("category").Default("Perpajakan").Index()
		table.Text("description").Nullable()
		table.BigInteger("base_price").Default(0)
		table.Boolean("is_active").Default(true)
		table.Timestamps()
	})
}
