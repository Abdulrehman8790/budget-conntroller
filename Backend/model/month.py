from tortoise import fields, models

class Month(models.Model):
    id = fields.IntField(pk=True)
    month = fields.CharField(max_length=20, default="January")
    user = fields.ForeignKeyField('models.User', related_name='months')
