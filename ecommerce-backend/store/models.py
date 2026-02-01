
from django.db import models
from django.contrib.auth.models import User

class Category(models.Model):
	name = models.CharField(max_length=100, unique=True)

	def __str__(self):
		return self.name

class Product(models.Model):
	name = models.CharField(max_length=255)
	description = models.TextField()
	price = models.DecimalField(max_digits=10, decimal_places=2)
	image = models.URLField(blank=True)
	category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='products')
	stock = models.PositiveIntegerField(default=0)
	created_at = models.DateTimeField(auto_now_add=True)

	def __str__(self):
		return self.name

class Cart(models.Model):
	user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='cart')
	product = models.ForeignKey(Product, on_delete=models.CASCADE)
	quantity = models.PositiveIntegerField(default=1)

	class Meta:
		unique_together = ('user', 'product')

	def __str__(self):
		return f"{self.user.username} - {self.product.name} ({self.quantity})"

class Order(models.Model):
	STATUS_CHOICES = [
		('Pending', 'Pending'),
		('Shipped', 'Shipped'),
		('Delivered', 'Delivered'),
	]
	user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
	total_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
	created_at = models.DateTimeField(auto_now_add=True)
	status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')

	def __str__(self):
		return f"Order #{self.id} by {self.user.username}"

	def calculate_total_price(self):
		total = sum(item.price * item.quantity for item in self.items.all())
		self.total_price = total
		self.save()

	def save(self, *args, **kwargs):
		super().save(*args, **kwargs)
		self.calculate_total_price()

class OrderItem(models.Model):
	order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
	product = models.ForeignKey(Product, on_delete=models.CASCADE)
	quantity = models.PositiveIntegerField(default=1)
	price = models.DecimalField(max_digits=10, decimal_places=2)

	def __str__(self):
		return f"{self.product.name} x {self.quantity} (Order #{self.order.id})"
