package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_sessions_table", Run: createSessionsTable},
	{Name: "0001_01_01_000002_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000003_create_jobs_table", Run: createJobsTable},
	{Name: "2026_12_19_000001_add_user_role_columns", Run: addUserRoleColumns},
	{Name: "2026_12_19_000002_create_clients_table", Run: createClientsTable},
	{Name: "2026_12_19_000003_create_tasks_table", Run: createTasksTable},
	{Name: "2026_12_19_000004_create_task_details_tables", Run: createTaskDetailsTables},
	{Name: "2026_12_19_000005_create_tax_reports_and_logs_tables", Run: createTaxReportsAndLogsTables},
	{Name: "2026_12_22_000001_create_services_table", Run: createServicesTable},
}
