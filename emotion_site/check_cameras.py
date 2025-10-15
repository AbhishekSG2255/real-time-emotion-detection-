import cv2

def list_cameras():
    print("Checking available cameras...")
    # Try to list all camera indices from 0 to 9
    available_cameras = []
    for i in range(10):
        cap = cv2.VideoCapture(i, cv2.CAP_DSHOW)  # Use DirectShow on Windows
        if cap.isOpened():
            ret, _ = cap.read()
            if ret:
                print(f"Camera {i} is available")
                available_cameras.append(i)
            cap.release()
        else:
            print(f"Camera {i} is not available")
    
    if not available_cameras:
        print("\nNo cameras were detected by OpenCV.")
        print("\nTroubleshooting steps:")
        print("1. Check Windows Device Manager for camera issues")
        print("2. Verify camera is enabled in Windows Privacy Settings:")
        print("   Settings -> Privacy & Security -> Camera")
        print("3. Try updating or reinstalling camera drivers")
    else:
        print(f"\nFound {len(available_cameras)} working camera(s)")

if __name__ == "__main__":
    list_cameras()