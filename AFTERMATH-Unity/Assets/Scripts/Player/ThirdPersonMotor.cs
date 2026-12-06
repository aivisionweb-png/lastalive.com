using UnityEngine;

namespace Aftermath
{
    [RequireComponent(typeof(CharacterController))]
    public sealed class ThirdPersonMotor : MonoBehaviour
    {
        [Header("Movement")]
        [SerializeField] private float walkSpeed = 4.2f;
        [SerializeField] private float sprintSpeed = 6.4f;
        [SerializeField] private float jumpHeight = 1.25f;
        [SerializeField] private float gravity = -22f;
        [SerializeField] private float turnSharpness = 14f;

        [Header("Camera")]
        [SerializeField] private Transform cameraPivot;
        [SerializeField] private Camera followCamera;
        [SerializeField] private float cameraDistance = 5.2f;
        [SerializeField] private float cameraHeight = 1.65f;
        [SerializeField] private float lookSensitivity = 2.2f;
        [SerializeField] private float minPitch = -28f;
        [SerializeField] private float maxPitch = 62f;

        private CharacterController controller;
        private float verticalVelocity;
        private float yaw;
        private float pitch = 12f;

        public Vector3 Velocity { get; private set; }

        private void Awake()
        {
            controller = GetComponent<CharacterController>();
            yaw = transform.eulerAngles.y;
            if (followCamera == null) followCamera = Camera.main;
        }

        private void Update()
        {
            var look = MobileInput.Look;
            if (Input.mousePresent && Input.GetMouseButton(1))
                look += new Vector2(Input.GetAxisRaw("Mouse X"), Input.GetAxisRaw("Mouse Y")) * 8f;

            yaw += look.x * lookSensitivity;
            pitch = Mathf.Clamp(pitch - look.y * lookSensitivity, minPitch, maxPitch);

            var move = MobileInput.Move;
            if (move.sqrMagnitude < 0.01f)
                move = new Vector2(Input.GetAxisRaw("Horizontal"), Input.GetAxisRaw("Vertical"));
            move = Vector2.ClampMagnitude(move, 1f);

            var cameraForward = Quaternion.Euler(0f, yaw, 0f) * Vector3.forward;
            var cameraRight = Quaternion.Euler(0f, yaw, 0f) * Vector3.right;
            var direction = cameraForward * move.y + cameraRight * move.x;
            if (direction.sqrMagnitude > 0.001f)
            {
                var targetRotation = Quaternion.LookRotation(direction.normalized, Vector3.up);
                transform.rotation = Quaternion.Slerp(transform.rotation, targetRotation, turnSharpness * Time.deltaTime);
            }

            var sprint = MobileInput.SprintHeld || Input.GetKey(KeyCode.LeftShift);
            var speed = sprint ? sprintSpeed : walkSpeed;
            if (controller.isGrounded && verticalVelocity < 0f) verticalVelocity = -2f;
            if (controller.isGrounded && (MobileInput.JumpPressed || Input.GetKeyDown(KeyCode.Space)))
                verticalVelocity = Mathf.Sqrt(jumpHeight * -2f * gravity);
            verticalVelocity += gravity * Time.deltaTime;

            var horizontal = direction * speed;
            Velocity = new Vector3(horizontal.x, verticalVelocity, horizontal.z);
            controller.Move(Velocity * Time.deltaTime);
            UpdateCamera();
        }

        private void UpdateCamera()
        {
            if (followCamera == null) return;
            var target = transform.position + Vector3.up * cameraHeight;
            var rotation = Quaternion.Euler(pitch, yaw, 0f);
            var desired = target - rotation * Vector3.forward * cameraDistance;
            if (Physics.Linecast(target, desired, out var hit, Physics.DefaultRaycastLayers, QueryTriggerInteraction.Ignore))
                desired = hit.point + hit.normal * 0.18f;
            followCamera.transform.position = Vector3.Lerp(followCamera.transform.position, desired, 1f - Mathf.Exp(-14f * Time.deltaTime));
            followCamera.transform.rotation = rotation;
        }

        private void LateUpdate() => MobileInput.ResetFrameInput();
    }
}
