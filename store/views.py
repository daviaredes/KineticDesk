from django.shortcuts import render

def home(request):
    # O caminho começa DEPOIS da pasta 'templates/'
    return render(request, 'Kinetic-desk-statics-html/home-html/index.html')

def login_view(request):
    return render(request, 'Kinetic-desk-statics-html/accounts-html/login.html')

def signup_view(request):
    return render(request, 'Kinetic-desk-statics-html/accounts-html/signup.html')

def produtos(request):
    return render(request, 'Kinetic-desk-statics-html/products-html/products.html')

def venda(request):
    return render(request, 'Kinetic-desk-statics-html/seller-html/seller.html')

def modal_quick_view(request):
    return render(request, 'Kinetic-desk-statics-html/placeholder-html/modal-placeholder.html')