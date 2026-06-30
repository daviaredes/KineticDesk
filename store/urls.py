from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('login/', views.login_view, name='url_login'),   # O nome aqui é 'url_login'
    path('cadastro/', views.signup_view, name='url_signup'), # O nome aqui é 'url_signup'
    path('produtos/', views.produtos, name='url_produtos'),
    path('vender/', views.venda, name='url_venda'),
    path('modal/', views.modal_quick_view, name='url_modal')
]
