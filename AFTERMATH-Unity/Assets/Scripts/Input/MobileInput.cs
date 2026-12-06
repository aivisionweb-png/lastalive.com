using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Aftermath
{
    public static class MobileInput
    {
        public static Vector2 Move;
        public static Vector2 Look;
        public static bool SprintHeld;
        public static bool JumpPressed;
        public static bool FireHeld;
        public static bool AimHeld;
        public static bool ReloadPressed;

        public static void ResetFrameInput()
        {
            Look = Vector2.zero;
            JumpPressed = false;
            ReloadPressed = false;
        }
    }

    public sealed class VirtualJoystick : MonoBehaviour, IPointerDownHandler, IDragHandler, IPointerUpHandler
    {
        [SerializeField] private RectTransform knob;
        [SerializeField] private float radius = 64f;
        private RectTransform root;
        private Canvas canvas;

        private void Awake()
        {
            root = transform as RectTransform;
            canvas = GetComponentInParent<Canvas>();
        }

        public void OnPointerDown(PointerEventData eventData) => OnDrag(eventData);

        public void OnDrag(PointerEventData eventData)
        {
            if (root == null || knob == null) return;
            if (!RectTransformUtility.ScreenPointToLocalPointInRectangle(root, eventData.position, canvas != null && canvas.renderMode != RenderMode.ScreenSpaceOverlay ? canvas.worldCamera : null, out var local)) return;
            var value = Vector2.ClampMagnitude(local / Mathf.Max(1f, radius), 1f);
            knob.anchoredPosition = value * radius;
            MobileInput.Move = value;
        }

        public void OnPointerUp(PointerEventData eventData)
        {
            if (knob != null) knob.anchoredPosition = Vector2.zero;
            MobileInput.Move = Vector2.zero;
        }
    }

    public sealed class TouchLookArea : MonoBehaviour, IPointerDownHandler, IDragHandler, IPointerUpHandler
    {
        [SerializeField] private float sensitivity = 0.12f;
        private Vector2 previous;
        private bool active;

        public void OnPointerDown(PointerEventData eventData)
        {
            previous = eventData.position;
            active = true;
        }

        public void OnDrag(PointerEventData eventData)
        {
            if (!active) return;
            var delta = eventData.position - previous;
            previous = eventData.position;
            MobileInput.Look += delta * sensitivity;
        }

        public void OnPointerUp(PointerEventData eventData) => active = false;
    }

    public sealed class HoldActionButton : MonoBehaviour, IPointerDownHandler, IPointerUpHandler, IPointerClickHandler
    {
        public enum ActionType { Sprint, Jump, Fire, Aim, Reload }
        public ActionType action;

        public void OnPointerDown(PointerEventData eventData)
        {
            if (action == ActionType.Sprint) MobileInput.SprintHeld = true;
            if (action == ActionType.Fire) MobileInput.FireHeld = true;
            if (action == ActionType.Aim) MobileInput.AimHeld = true;
        }

        public void OnPointerUp(PointerEventData eventData)
        {
            if (action == ActionType.Sprint) MobileInput.SprintHeld = false;
            if (action == ActionType.Fire) MobileInput.FireHeld = false;
            if (action == ActionType.Aim) MobileInput.AimHeld = false;
        }

        public void OnPointerClick(PointerEventData eventData)
        {
            if (action == ActionType.Jump) MobileInput.JumpPressed = true;
            if (action == ActionType.Reload) MobileInput.ReloadPressed = true;
        }
    }
}
