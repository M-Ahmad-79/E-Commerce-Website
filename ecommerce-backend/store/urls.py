from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register_user, name='register'),
    path('login/', views.login_user, name='login'),
    path('categories/', views.CategoryListView.as_view(), name='category-list'),
    path('products/', views.ProductListView.as_view(), name='product-list'),
    path('products/<int:pk>/', views.ProductDetailView.as_view(), name='product-detail'),
    path('cart/', views.get_cart, name='cart'),
    path('cart/add/', views.add_to_cart, name='cart-add'),
    path('cart/update/', views.update_cart, name='cart-update'),
    path('cart/remove/<int:cart_item_id>/', views.remove_from_cart, name='cart-remove'),
    path('orders/create/', views.create_order, name='order-create'),
    path('orders/', views.get_orders, name='order-list'),
    path('orders/<int:order_id>/', views.get_order_detail, name='order-detail'),
]
