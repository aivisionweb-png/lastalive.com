using System.Collections;
using UnityEngine;

namespace Aftermath
{
    public sealed class WeaponController : MonoBehaviour
    {
        [Header("Rifle tuning")]
        [SerializeField] private float damage = 28f;
        [SerializeField] private float roundsPerMinute = 540f;
        [SerializeField] private float range = 180f;
        [SerializeField] private int magazineSize = 30;
        [SerializeField] private int reserveAmmo = 120;
        [SerializeField] private float reloadSeconds = 1.8f;
        [SerializeField] private float hipFov = 68f;
        [SerializeField] private float aimFov = 48f;
        [SerializeField] private LayerMask hitMask = Physics.DefaultRaycastLayers;

        private Camera viewCamera;
        private int magazine;
        private float nextShot;
        private bool reloading;
        private bool aimHeld;

        public int Magazine => magazine;
        public int ReserveAmmo => reserveAmmo;
        public bool IsReloading => reloading;
        public bool IsAiming => aimHeld;

        private void Awake()
        {
            viewCamera = Camera.main;
            magazine = magazineSize;
        }

        private void Update()
        {
            if (viewCamera == null) viewCamera = Camera.main;
            aimHeld = MobileInput.AimHeld || Input.GetMouseButton(1);
            if (viewCamera != null)
                viewCamera.fieldOfView = Mathf.Lerp(viewCamera.fieldOfView, aimHeld ? aimFov : hipFov, 1f - Mathf.Exp(-12f * Time.deltaTime));

            if (MobileInput.ReloadPressed || Input.GetKeyDown(KeyCode.R)) StartReload();
            if (MobileInput.FireHeld || Input.GetMouseButton(0)) TryFire();
        }

        private void TryFire()
        {
            if (reloading || magazine <= 0 || Time.time < nextShot || viewCamera == null) return;
            nextShot = Time.time + 60f / Mathf.Max(1f, roundsPerMinute);
            magazine--;

            var ray = viewCamera.ViewportPointToRay(new Vector3(.5f, .5f, 0f));
            if (Physics.Raycast(ray, out var hit, range, hitMask, QueryTriggerInteraction.Ignore))
            {
                var target = hit.collider.GetComponentInParent<Damageable>();
                if (target != null) target.ApplyDamage(damage);
                Debug.DrawLine(ray.origin, hit.point, target != null ? Color.red : Color.yellow, .7f);
            }
        }

        private void StartReload()
        {
            if (!reloading && magazine < magazineSize && reserveAmmo > 0)
                StartCoroutine(ReloadRoutine());
        }

        private IEnumerator ReloadRoutine()
        {
            reloading = true;
            yield return new WaitForSeconds(reloadSeconds);
            var needed = magazineSize - magazine;
            var loaded = Mathf.Min(needed, reserveAmmo);
            magazine += loaded;
            reserveAmmo -= loaded;
            reloading = false;
        }

        public void AddReserveAmmo(int amount) { reserveAmmo = Mathf.Max(0, reserveAmmo + amount); }
    }
}