from tortoise import fields
from tortoise.models import Model
from datetime import datetime

class Budget(Model):
    id = fields.IntField(pk=True)
    title = fields.CharField(max_length=255, null=True)
    earning = fields.FloatField()
    spending = fields.FloatField()
    remaining = fields.FloatField()
 
    user = fields.ForeignKeyField('models.User', related_name='budgets')

    class Meta:
        table = "budget"
