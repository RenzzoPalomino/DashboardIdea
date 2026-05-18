using Microsoft.AspNetCore.Mvc;

namespace DashboardIdea.Controllers
{
    public class ReportesController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
