using Microsoft.AspNetCore.Mvc;

namespace DashboardIdea.Controllers
{
    public class WebhooksController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
