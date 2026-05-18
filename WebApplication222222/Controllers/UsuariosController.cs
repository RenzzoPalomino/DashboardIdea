using Microsoft.AspNetCore.Mvc;

namespace DashboardIdea.Controllers
{
    public class UsuariosController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
