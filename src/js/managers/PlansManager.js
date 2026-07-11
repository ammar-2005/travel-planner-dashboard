export class PlansManager {
  constructor() {
    this.storageKey = 'wanderlust_plans';
  }

  getAllPlans() {
    const plans = localStorage.getItem(this.storageKey);
    return plans ? JSON.parse(plans) : [];
  }

  savePlan(plan) {
    const plans = this.getAllPlans();
   
    const exists = plans.some(p => p.id === plan.id);
    if (exists) return false;

    plans.push({
      ...plan,
      savedAt: new Date().toISOString()
    });
    localStorage.setItem(this.storageKey, JSON.stringify(plans));
    return true;
  }

  deletePlan(id) {
    let plans = this.getAllPlans();
    plans = plans.filter(p => p.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(plans));
  }
   clearAll() {
    localStorage.removeItem(this.storageKey);
  }
 updateBadgeCount() {
  const badge = document.querySelector('.filter-lw-count');
  if (badge) {
    badge.textContent = this.getAllPlans().length;
  }
}
}
export const plansManager = new PlansManager();