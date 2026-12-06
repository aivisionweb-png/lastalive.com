using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Aftermath
{
    public sealed class AftermathBootstrap : MonoBehaviour
    {
        private static bool bootstrapped;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        private static void EnsureBootstrap()
        {
            if (bootstrapped || FindObjectOfType<AftermathBootstrap>() != null) return;
            var root = new GameObject("AFTERMATH_RUNTIME");
            root.AddComponent<AftermathBootstrap>();
        }

        private void Awake()
        {
            if (bootstrapped) { Destroy(gameObject); return; }
            bootstrapped = true;
            DontDestroyOnLoad(gameObject);
            BuildWorld();
            BuildPlayer();
            BuildTargetDummies();
            BuildMobileUI();
        }

        private void BuildWorld()
        {
            RenderSettings.ambientLight = new Color(0.32f, 0.36f, 0.35f);
            RenderSettings.fog = true;
            RenderSettings.fogColor = new Color(0.34f, 0.39f, 0.38f);
            RenderSettings.fogMode = FogMode.Exponential;
            RenderSettings.fogDensity = 0.0035f;

            var sun = new GameObject("Overcast_Sun").AddComponent<Light>();
            sun.type = LightType.Directional;
            sun.intensity = 1.05f;
            sun.transform.rotation = Quaternion.Euler(48f, -32f, 0f);

            var ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
            ground.name = "District_09_Ground";
            ground.transform.localScale = new Vector3(90f, 1f, 90f);
            ground.GetComponent<Renderer>().material = Material(new Color(0.22f, 0.25f, 0.23f));

            var random = new System.Random(90210);
            for (var i = 0; i < 46; i++)
            {
                var x = (float)(random.NextDouble() * 220 - 110);
                var z = (float)(random.NextDouble() * 220 - 110);
                if (Mathf.Abs(x) < 14f && Mathf.Abs(z) < 14f) continue;
                var building = GameObject.CreatePrimitive(PrimitiveType.Cube);
                building.name = "Ruined_Building_" + i.ToString("00");
                var width = 7f + (float)random.NextDouble() * 12f;
                var height = 5f + (float)random.NextDouble() * 22f;
                var depth = 7f + (float)random.NextDouble() * 12f;
                building.transform.SetPositionAndRotation(new Vector3(x, height * 0.5f, z), Quaternion.Euler(0f, random.Next(0, 4) * 90f, 0f));
                building.transform.localScale = new Vector3(width, height, depth);
                building.GetComponent<Renderer>().material = Material(Color.Lerp(new Color(.18f,.2f,.19f), new Color(.38f,.36f,.31f), (float)random.NextDouble()));
            }

            for (var i = 0; i < 8; i++)
            {
                var road = GameObject.CreatePrimitive(PrimitiveType.Cube);
                road.name = "Broken_Road";
                road.transform.position = new Vector3(0f, .015f, (i - 4) * 26f);
                road.transform.localScale = new Vector3(230f, .03f, 5f);
                road.GetComponent<Renderer>().material = Material(new Color(.12f,.14f,.13f));
            }
        }

        private void BuildPlayer()
        {
            var player = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            player.name = "Player_Operator";
            player.transform.position = new Vector3(0f, 1.1f, 0f);
            var capsuleCollider = player.GetComponent<CapsuleCollider>();
            Destroy(capsuleCollider);
            var controller = player.AddComponent<CharacterController>();
            controller.height = 1.8f;
            controller.radius = .36f;
            controller.center = new Vector3(0f, .9f, 0f);
            controller.slopeLimit = 48f;
            controller.stepOffset = .32f;
            player.GetComponent<Renderer>().material = Material(new Color(.16f,.22f,.2f));

            var cameraObject = new GameObject("Third_Person_Camera");
            cameraObject.tag = "MainCamera";
            var camera = cameraObject.AddComponent<Camera>();
            camera.fieldOfView = 68f;
            camera.nearClipPlane = .08f;
            cameraObject.AddComponent<AudioListener>();
            player.AddComponent<ThirdPersonMotor>();
            player.AddComponent<WeaponController>();
            player.AddComponent<CombatHud>();
            cameraObject.transform.position = new Vector3(0f, 3f, -6f);
        }

        private void BuildTargetDummies()
        {
            for (var i = 0; i < 3; i++)
            {
                var target = GameObject.CreatePrimitive(PrimitiveType.Capsule);
                target.name = "Combat_Test_Target_" + (i + 1);
                target.transform.position = new Vector3((i - 1) * 2.8f, 1f, 13f + i * 3f);
                target.transform.localScale = new Vector3(1.1f, 1.8f, 1.1f);
                target.GetComponent<Renderer>().material = Material(new Color(.55f, .18f, .14f));
                target.AddComponent<Damageable>();
            }
        }

        private void BuildMobileUI()
        {
            if (FindObjectOfType<EventSystem>() == null)
            {
                var es = new GameObject("EventSystem", typeof(EventSystem), typeof(StandaloneInputModule));
            }

            var canvasObject = new GameObject("Mobile_HUD", typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
            var canvas = canvasObject.GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var scaler = canvasObject.GetComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(1920, 1080);
            scaler.matchWidthOrHeight = .5f;

            var look = Panel(canvas.transform, "Touch_Look_Area", new Color(1,1,1,.012f), new Vector2(.36f,0), new Vector2(1,1), new Vector2(0,0), new Vector2(0,0));
            look.AddComponent<TouchLookArea>();

            var stick = Panel(canvas.transform, "Movement_Joystick", new Color(.05f,.08f,.08f,.45f), new Vector2(0,0), new Vector2(0,0), new Vector2(155,155), new Vector2(0,0));
            var stickImage = stick.GetComponent<Image>();
            stickImage.raycastTarget = true;
            var knob = Panel(stick.transform, "Joystick_Knob", new Color(.35f,.85f,.72f,.8f), new Vector2(.5f,.5f), new Vector2(.5f,.5f), new Vector2(62,62), new Vector2(0,0));
            var joystick = stick.AddComponent<VirtualJoystick>();
            typeof(VirtualJoystick).GetField("knob", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)?.SetValue(joystick, knob);

            MakeActionButton(canvas.transform, "SPRINT", new Vector2(1,0), new Vector2(-150,150), HoldActionButton.ActionType.Sprint);
            MakeActionButton(canvas.transform, "JUMP", new Vector2(1,0), new Vector2(-145,285), HoldActionButton.ActionType.Jump);
            MakeActionButton(canvas.transform, "FIRE", new Vector2(1,0), new Vector2(-150,420), HoldActionButton.ActionType.Fire);
            MakeActionButton(canvas.transform, "AIM", new Vector2(1,0), new Vector2(-285,150), HoldActionButton.ActionType.Aim);
            MakeActionButton(canvas.transform, "RELOAD", new Vector2(1,0), new Vector2(-285,285), HoldActionButton.ActionType.Reload);

            var title = Text(canvas.transform, "AFTERMATH // THE LAST CITY", 22, new Vector2(0,1), new Vector2(24,-24), TextAnchor.UpperLeft);
            title.color = new Color(.78f,.88f,.83f);
        }

        private static RectTransform Panel(Transform parent, string name, Color color, Vector2 anchorMin, Vector2 anchorMax, Vector2 size, Vector2 position)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Image));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.anchorMin = anchorMin; rt.anchorMax = anchorMax; rt.sizeDelta = size; rt.anchoredPosition = position;
            go.GetComponent<Image>().color = color;
            return rt;
        }

        private static void MakeActionButton(Transform parent, string label, Vector2 anchor, Vector2 position, HoldActionButton.ActionType action)
        {
            var rt = Panel(parent, label + "_Button", new Color(.06f,.12f,.11f,.76f), anchor, anchor, new Vector2(112,76), position);
            rt.GetComponent<Image>().raycastTarget = true;
            rt.gameObject.AddComponent<HoldActionButton>().action = action;
            var text = Text(rt, label, 17, new Vector2(.5f,.5f), Vector2.zero, TextAnchor.MiddleCenter);
            text.color = Color.white;
        }

        private static Text Text(Transform parent, string value, int size, Vector2 anchor, Vector2 position, TextAnchor align)
        {
            var go = new GameObject("Label", typeof(RectTransform), typeof(Text));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.anchorMin = anchor; rt.anchorMax = anchor; rt.anchoredPosition = position; rt.sizeDelta = new Vector2(440,54);
            var text = go.GetComponent<Text>();
            text.text = value; text.font = Resources.GetBuiltinResource<Font>("Arial.ttf"); text.fontSize = size; text.alignment = align; text.raycastTarget = false;
            return text;
        }

        private static Material Material(Color color)
        {
            var shader = Shader.Find("Universal Render Pipeline/Lit") ?? Shader.Find("Standard");
            var material = new Material(shader);
            material.color = color;
            return material;
        }
    }
}
