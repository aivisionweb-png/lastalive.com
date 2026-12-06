using UnityEngine;

namespace Aftermath
{
    public sealed class Damageable : MonoBehaviour
    {
        [SerializeField] private float maxHealth = 100f;
        public float Health { get; private set; }
        public bool IsDead => Health <= 0f;

        private void Awake() { Health = maxHealth; }

        public void ApplyDamage(float amount)
        {
            if (IsDead || amount <= 0f) return;
            Health = Mathf.Max(0f, Health - amount);
            if (IsDead) gameObject.SetActive(false);
        }
    }
}