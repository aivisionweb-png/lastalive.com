using UnityEngine;

namespace Aftermath
{
    public sealed class CombatHud : MonoBehaviour
    {
        private WeaponController weapon;
        private GUIStyle ammoStyle;
        private GUIStyle centerStyle;

        private void Awake() { weapon = GetComponent<WeaponController>(); }

        private void OnGUI()
        {
            if (weapon == null) return;
            if (ammoStyle == null)
            {
                ammoStyle = new GUIStyle(GUI.skin.label) { fontSize = 25, alignment = TextAnchor.MiddleRight, fontStyle = FontStyle.Bold };
                centerStyle = new GUIStyle(GUI.skin.label) { fontSize = 28, alignment = TextAnchor.MiddleCenter, fontStyle = FontStyle.Bold };
            }

            GUI.color = new Color(.9f, .96f, .92f, .95f);
            var cx = Screen.width * .5f;
            var cy = Screen.height * .5f;
            GUI.Label(new Rect(cx - 20, cy - 22, 40, 44), "+", centerStyle);
            var status = weapon.IsReloading ? "RELOADING..." : weapon.Magazine + "  /  " + weapon.ReserveAmmo;
            GUI.Label(new Rect(Screen.width - 270, Screen.height - 92, 235, 48), status, ammoStyle);
            GUI.color = Color.white;
        }
    }
}