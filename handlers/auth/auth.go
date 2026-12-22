package auth

import (
	"net/http"
	"strings"

	"golang.org/x/crypto/bcrypt"

	fwauth "go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/models"
)

func ShowLogin(r *web.Request) *web.Response {
	if fwauth.Check(r.Context()) {
		return web.Redirect("/dashboard")
	}
	return inertia.Render("Auth/Login", inertia.Props{})
}

func Login(r *web.Request) *web.Response {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
		Remember bool   `json:"remember"`
	}
	if err := r.BindInto(&body); err != nil {
		return inertia.Render("Auth/Login", inertia.Props{
			"error": "Email dan password wajib diisi.",
		}).WithStatus(http.StatusUnprocessableEntity)
	}

	email := strings.TrimSpace(strings.ToLower(body.Email))
	user, err := db.SelectOne[models.User](r.Context(), "select * from users where lower(email) = ? limit 1", email)
	if err != nil {
		return inertia.Render("Auth/Login", inertia.Props{
			"error": "Email atau password tidak valid.",
		}).WithStatus(http.StatusUnprocessableEntity)
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(body.Password)); err != nil {
		return inertia.Render("Auth/Login", inertia.Props{
			"error": "Email atau password tidak valid.",
		}).WithStatus(http.StatusUnprocessableEntity)
	}

	if err := fwauth.Login(r, &user, body.Remember); err != nil {
		return inertia.Render("Auth/Login", inertia.Props{
			"error": "Gagal membuat sesi login.",
		}).WithStatus(http.StatusInternalServerError)
	}

	return web.Redirect("/dashboard")
}

func Logout(r *web.Request) *web.Response {
	_ = fwauth.Logout(r)
	return web.Redirect("/login")
}
