Write-Host "Kubernetes Setup for Restaurant App" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Yellow

# 1. Check prerequisites
Write-Host "`n[1] Checking prerequisites..." -ForegroundColor Green
try {
    kubectl version --client | Out-Null
    Write-Host "  kubectl: OK" -ForegroundColor Green
} catch {
    Write-Host "  kubectl: NOT FOUND" -ForegroundColor Red
    Write-Host "  Download from: https://kubernetes.io/docs/tasks/tools/" -ForegroundColor Yellow
    exit 1
}

try {
    kubectl cluster-info | Out-Null
    Write-Host "  Kubernetes: RUNNING" -ForegroundColor Green
} catch {
    Write-Host "  Kubernetes: NOT RUNNING" -ForegroundColor Red
    Write-Host "  Enable Kubernetes in Docker Desktop or start Minikube" -ForegroundColor Yellow
    exit 1
}

# 2. Create namespace
Write-Host "`n[2] Creating namespace..." -ForegroundColor Green
kubectl create namespace restaurant 2>$null
if ($LASTEXITCODE -ne 0) {
    kubectl get namespace restaurant 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  Namespace already exists" -ForegroundColor Yellow
    }
}

# 3. Build Docker images
Write-Host "`n[3] Building Docker images..." -ForegroundColor Green
Write-Host "  Building backend..." -ForegroundColor Gray
docker build -t restaurant-backend:latest ./backend

Write-Host "  Building frontend..." -ForegroundColor Gray
docker build -t restaurant-frontend:latest ./frontend

# 4. Create YAML files
Write-Host "`n[4] Creating Kubernetes configuration files..." -ForegroundColor Green

# Create MongoDB YAML
$mongodbYaml = @"
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: restaurant-mongodb
  namespace: restaurant
spec:
  serviceName: restaurant-mongodb
  replicas: 1
  selector:
    matchLabels:
      app: restaurant-mongodb
  template:
    metadata:
      labels:
        app: restaurant-mongodb
    spec:
      containers:
      - name: mongodb
        image: mongo:6.0
        ports:
        - containerPort: 27017
        env:
        - name: MONGO_INITDB_ROOT_USERNAME
          value: "admin"
        - name: MONGO_INITDB_ROOT_PASSWORD
          value: "Admin@123"
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
---
apiVersion: v1
kind: Service
metadata:
  name: restaurant-mongodb
  namespace: restaurant
spec:
  selector:
    app: restaurant-mongodb
  ports:
  - port: 27017
    targetPort: 27017
"@

# Create Backend YAML
$backendYaml = @"
apiVersion: apps/v1
kind: Deployment
metadata:
  name: restaurant-backend
  namespace: restaurant
spec:
  replicas: 2
  selector:
    matchLabels:
      app: restaurant-backend
  template:
    metadata:
      labels:
        app: restaurant-backend
    spec:
      containers:
      - name: backend
        image: restaurant-backend:latest
        imagePullPolicy: IfNotPresent
        ports:
        - containerPort: 5000
        env:
        - name: MONGO_URI
          value: "mongodb://admin:Admin@123@restaurant-mongodb:27017/restaurant_db"
        - name: PORT
          value: "5000"
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "200m"
---
apiVersion: v1
kind: Service
metadata:
  name: restaurant-backend
  namespace: restaurant
spec:
  selector:
    app: restaurant-backend
  ports:
  - port: 5000
    targetPort: 5000
"@

# Create Frontend YAML
$frontendYaml = @"
apiVersion: apps/v1
kind: Deployment
metadata:
  name: restaurant-frontend
  namespace: restaurant
spec:
  replicas: 2
  selector:
    matchLabels:
      app: restaurant-frontend
  template:
    metadata:
      labels:
        app: restaurant-frontend
    spec:
      containers:
      - name: frontend
        image: restaurant-frontend:latest
        imagePullPolicy: IfNotPresent
        ports:
        - containerPort: 80
        env:
        - name: REACT_APP_API_URL
          value: "http://restaurant-backend:5000"
        resources:
          requests:
            memory: "64Mi"
            cpu: "50m"
          limits:
            memory: "128Mi"
            cpu: "100m"
---
apiVersion: v1
kind: Service
metadata:
  name: restaurant-frontend
  namespace: restaurant
spec:
  selector:
    app: restaurant-frontend
  ports:
  - port: 80
    targetPort: 80
  type: LoadBalancer
"@

# Create HPA YAML
$hpaYaml = @"
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: restaurant-backend-hpa
  namespace: restaurant
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: restaurant-backend
  minReplicas: 1
  maxReplicas: 5
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 50
"@

# 5. Apply configurations
Write-Host "`n[5] Deploying MongoDB..." -ForegroundColor Green
$mongodbYaml | kubectl apply -f -

Write-Host "  Waiting for MongoDB (10 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host "`n[6] Deploying Backend API..." -ForegroundColor Green
$backendYaml | kubectl apply -f -

Write-Host "`n[7] Deploying Frontend..." -ForegroundColor Green
$frontendYaml | kubectl apply -f -

# 6. Install Metrics Server
Write-Host "`n[8] Installing Metrics Server for HPA..." -ForegroundColor Green
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml 2>$null
Write-Host "  Waiting for Metrics Server (20 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 20

# 7. Create HPA
Write-Host "`n[9] Creating Horizontal Pod Autoscaler..." -ForegroundColor Green
$hpaYaml | kubectl apply -f -

# 8. Show status
Write-Host "`n[10] Deployment Status:" -ForegroundColor Green
Write-Host "-" * 40

Write-Host "Pods:" -ForegroundColor Cyan
kubectl get pods -n restaurant

Write-Host "`nServices:" -ForegroundColor Cyan
kubectl get svc -n restaurant

Write-Host "`nHPA:" -ForegroundColor Cyan
kubectl get hpa -n restaurant

# 9. Show access info
Write-Host "`n[11] Access Information:" -ForegroundColor Green
Write-Host "-" * 40
Write-Host "Frontend (use port-forward):" -ForegroundColor Cyan
Write-Host "  kubectl port-forward svc/restaurant-frontend 3000:80 -n restaurant" -ForegroundColor Gray
Write-Host "  Then open: http://localhost:3000" -ForegroundColor Yellow

Write-Host "`nBackend API:" -ForegroundColor Cyan
Write-Host "  kubectl port-forward svc/restaurant-backend 5000:5000 -n restaurant" -ForegroundColor Gray
Write-Host "  Test: http://localhost:5000/api/health" -ForegroundColor Yellow

Write-Host "`nUseful Commands:" -ForegroundColor Green
Write-Host "  kubectl logs -f deployment/restaurant-backend -n restaurant" -ForegroundColor Gray
Write-Host "  kubectl get all -n restaurant" -ForegroundColor Gray
Write-Host "  kubectl delete namespace restaurant" -ForegroundColor Gray

Write-Host "`n✅ Setup Complete!" -ForegroundColor Green
Write-Host "Restaurant app is now running on Kubernetes with auto-scaling!" -ForegroundColor Yellow
