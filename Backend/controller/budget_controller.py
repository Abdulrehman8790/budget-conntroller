from fastapi import APIRouter, HTTPException, status, Depends
from model.budget import Budget
from pydantic import BaseModel
from typing import List, Optional
from helper.get_current_user import get_current_user

from model.month import Month

class BudgetBase(BaseModel):
    earning: float
    spending: float
    remaining: float
    title: str 

class MonthBase(BaseModel):
    month: str

router = APIRouter()

@router.post("/budget")
async def create_budget(budget: BudgetBase, user=Depends(get_current_user)):
    try:
        new_budget = Budget(
            title=budget.title,
            earning=budget.earning,
            spending=budget.spending,
            remaining=budget.remaining,
            user_id=user.id
        )
        await new_budget.save()
        return {
            "success": True,
            "message": "Budget created successfully"
        }
    except Exception as e:
        return {
            "success": False,
            "message": f"An error occurred while creating the budget: {str(e)}"
        }

@router.put("/budget/{budget_id}")
async def update_budget(
    budget_id: int,
    budget: BudgetBase,
    user=Depends(get_current_user)
):
    try:
        existing_budget = await Budget.get_or_none(id=budget_id)
        if not existing_budget:
            raise HTTPException(status_code=404, detail="Budget not found")
        existing_budget.title = budget.title
        existing_budget.earning = budget.earning
        existing_budget.spending = budget.spending
        existing_budget.remaining = budget.remaining
        await existing_budget.save()
        return {
            "success": True,
            "message": "Budget updated successfully"
        }
    except Exception as e:
        return {
            "success": False,
            "message": f"An error occurred while updating the budget: {str(e)}"
        }

@router.get("/search")
async def search_budgets(user=Depends(get_current_user)):
    try:
        # There is no 'date' field in the Budget model, so we cannot order by '-date'
        budgets = await Budget.filter(user=user).order_by('-id')
        data = [
            {
                "id": b.id,
                "title": b.title,
                "earning": b.earning,
                "spending": b.spending,
                "remaining": b.remaining,
            }
            for b in budgets
        ]
        return {"success": True, "data": data}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while fetching budgets: {str(e)}"
        )

@router.delete("/budget/{budget_id}")
async def delete_budget(budget_id: int, user=Depends(get_current_user)):
    try:
        await Budget.filter(id=budget_id, user=user).delete()
        return {"success": True, "message": "Budget deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=404, detail="Budget not found")

@router.get("/totalsearch")
async def total_search(user=Depends(get_current_user)):
    try:
        # There is no 'date' field in the Budget model, so we cannot order by '-date'
        budgets = await Budget.filter(user=user).order_by('-id')
        total_earning = sum(budget.earning for budget in budgets)
        total_spending = sum(budget.spending for budget in budgets)
        total_remaining = total_earning - total_spending
        return {
            "success": True,
            "total_earning": total_earning,
            "total_spending": total_spending,
            "total_remaining": total_remaining
        }
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"An error occurred: {str(e)}")


@router.put("/month")
async def set_month(month: MonthBase, user=Depends(get_current_user)):
    try:

        # Try to get the user's month entry, or create if not exists
        user_month, created = await Month.get_or_create(user=user)
        user_month.month = month.month
        await user_month.save()
        return {"success": True, "data": user_month.month}
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"An error occurred: {str(e)}")


@router.get("/month")
async def get_month(user=Depends(get_current_user)):
    try:
        user_month = await Month.get_or_none(user=user)
        if user_month is None:
            return {"success": True, "data": "January"}
        return {"success": True, "data": user_month.month}
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"An error occurred: {str(e)}")