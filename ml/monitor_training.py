import time
import os
import re

def get_last_line(filepath):
    if not os.path.exists(filepath):
        return ""
    with open(filepath, 'rb') as f:
        try:
            f.seek(-2000, 2)
        except IOError:
            f.seek(0)
        lines = f.read().decode('utf-8', errors='ignore').splitlines()
        return lines[-1] if lines else ""

def monitor():
    print("\033[H\033[J") # Clear screen
    print("="*60)
    print("  TruthLens AI - Training Monitor")
    print("="*60)
    
    log_path = "ml/training_log.txt"
    err_path = "ml/training_error.txt"
    
    while True:
        # Get Epoch Info from log
        epoch_info = "Waiting for epoch info..."
        if os.path.exists(log_path):
            with open(log_path, 'r') as f:
                content = f.read()
                steps = re.findall(r"STEP \d: .*", content)
                epochs = re.findall(r"Epoch \d/\d", content)
                current_step = steps[-1] if steps else "Initializing..."
                current_epoch = epochs[-1] if epochs else "Epoch 1/?"
        
        # Get Progress from error log (tqdm)
        last_err = get_last_line(err_path)
        # Example: Training:   2%|2         | 11/449 [13:36<8:48:18, 72.37s/it, loss=0.712]
        progress = "Calculating..."
        loss = "N/A"
        eta = "N/A"
        
        match = re.search(r"(\d+)%\|.*\| (\d+/\d+) \[(.*)<(.*), (.*)s/it, loss=(.*)\]", last_err)
        if match:
            percent, batch, elapsed, eta, speed, loss_val = match.groups()
            progress = f"{percent}% ({batch})"
            loss = loss_val
            eta = eta
        
        print("\033[H") # Reset cursor to top
        print("="*60)
        print("  TruthLens AI - Training Monitor")
        print("="*60)
        print(f"Status:       \033[96m{current_step}\033[0m")
        print(f"Current:      \033[93m{current_epoch}\033[0m")
        print(f"Progress:     \033[92m{progress}\033[0m")
        print(f"Current Loss: \033[91m{loss}\033[0m")
        print(f"Estimated:    \033[95m{eta} remaining\033[0m")
        print("-" * 60)
        print("Monitoring... (Press Ctrl+C to exit)")
        
        time.sleep(10)

if __name__ == "__main__":
    try:
        monitor()
    except KeyboardInterrupt:
        print("\nMonitoring stopped.")
