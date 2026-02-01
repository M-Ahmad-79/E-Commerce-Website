
from django.contrib import admin
from .models import Category, Product, Cart, Order, OrderItem

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'product_count']
    search_fields = ['name']

    def product_count(self, obj):
        return obj.products.count()
    product_count.short_description = 'Products'

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'category', 'price', 'stock', 'created_at']
    list_filter = ['category', 'created_at']
    search_fields = ['name', 'description']
    list_editable = ['price', 'stock']
    readonly_fields = ['created_at']

    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'description', 'category')
        }),
        ('Pricing & Stock', {
            'fields': ('price', 'stock')
        }),
        ('Media', {
            'fields': ('image',)
        }),
        ('Metadata', {
            'fields': ('created_at',)
        }),
    )

@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'product', 'quantity', 'subtotal']
    list_filter = ['user']
    search_fields = ['user__username', 'product__name']

    def subtotal(self, obj):
        return f"${obj.product.price * obj.quantity:.2f}"
    subtotal.short_description = 'Subtotal'

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ['product', 'quantity', 'price', 'subtotal']
    can_delete = False

    def subtotal(self, obj):
        return f"${obj.price * obj.quantity:.2f}"
    subtotal.short_description = 'Subtotal'

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'total_price', 'status', 'created_at', 'item_count']
    list_filter = ['status', 'created_at']
    search_fields = ['user__username', 'id']
    list_editable = ['status']
    readonly_fields = ['user', 'total_price', 'created_at']
    inlines = [OrderItemInline]

    fieldsets = (
        ('Order Information', {
            'fields': ('user', 'status')
        }),
        ('Pricing', {
            'fields': ('total_price',)
        }),
        ('Metadata', {
            'fields': ('created_at',)
        }),
    )

    def item_count(self, obj):
        return obj.items.count()
    item_count.short_description = 'Items'

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ['id', 'order', 'product', 'quantity', 'price', 'subtotal']
    list_filter = ['order__status']
    search_fields = ['order__id', 'product__name']
    readonly_fields = ['order', 'product', 'quantity', 'price']

    def subtotal(self, obj):
        return f"${obj.price * obj.quantity:.2f}"
    subtotal.short_description = 'Subtotal'
