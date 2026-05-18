using Microsoft.AspNetCore.Mvc;

namespace DashboardIdea.Controllers
{
    public class Comercios : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
