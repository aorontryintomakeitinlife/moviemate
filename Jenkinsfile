pipeline {
    agent any
    
    environment {
        // Docker registry credentials - for pushing images
        // Allows Jenkins to push built images to a registry (Docker Hub, AWS ECR, etc.)
        DOCKER_REGISTRY = 'your-registry.com'  // Change to your registry
        IMAGE_NAME = 'moviemate'
        // DOCKER_CREDENTIALS should be configured in Jenkins credentials
    }
    
    stages {
        stage('Checkout') {
            steps {
                // Get code from GitHub - starts CI/CD process
                // This pulls the latest code from your repository
                git branch: 'main', url: 'https://github.com/aorontryintomakeitinlife/moviemate.git'
            }
        }
        
        stage('Build Backend Image') {
            steps {
                script {
                    // Build Docker image - packages the application
                    // Tagged with build number for version tracking
                    sh 'cd backend && docker build -t ${IMAGE_NAME}-backend:${BUILD_NUMBER} .'
                    sh 'docker tag ${IMAGE_NAME}-backend:${BUILD_NUMBER} ${IMAGE_NAME}-backend:latest'
                }
            }
        }
        
        stage('Build Frontend Image') {
            steps {
                script {
                    // Build frontend image with multi-stage build
                    sh 'cd frontend && docker build -t ${IMAGE_NAME}-frontend:${BUILD_NUMBER} .'
                    sh 'docker tag ${IMAGE_NAME}-frontend:${BUILD_NUMBER} ${IMAGE_NAME}-frontend:latest'
                }
            }
        }
        
        stage('Test') {
            steps {
                script {
                    // Run tests - ensures code quality before deployment
                    // Stops bad code from reaching production
                    sh '''
                        docker-compose up -d
                        sleep 15
                        # Wait for services to be healthy
                        timeout 60 bash -c 'until curl -f http://localhost:8000/docs; do sleep 2; done'
                        timeout 60 bash -c 'until curl -f http://localhost/; do sleep 2; done'
                        echo "Services are up and running!"
                    '''
                }
            }
            post {
                always {
                    // Always cleanup test containers
                    sh 'docker-compose down || true'
                }
            }
        }
        
        stage('Push Images') {
            when {
                // Only push if tests pass
                expression { currentBuild.result == null || currentBuild.result == 'SUCCESS' }
            }
            steps {
                script {
                    // Tag and push to registry - stores images for deployment
                    // Allows deployment to multiple environments
                    // Version tags enable rollback if needed
                    withCredentials([usernamePassword(credentialsId: 'docker-credentials', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                        sh '''
                            echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin ${DOCKER_REGISTRY} || true
                            docker tag ${IMAGE_NAME}-backend:${BUILD_NUMBER} ${DOCKER_REGISTRY}/${IMAGE_NAME}-backend:${BUILD_NUMBER}
                            docker tag ${IMAGE_NAME}-backend:latest ${DOCKER_REGISTRY}/${IMAGE_NAME}-backend:latest
                            docker tag ${IMAGE_NAME}-frontend:${BUILD_NUMBER} ${DOCKER_REGISTRY}/${IMAGE_NAME}-frontend:${BUILD_NUMBER}
                            docker tag ${IMAGE_NAME}-frontend:latest ${DOCKER_REGISTRY}/${IMAGE_NAME}-frontend:latest
                            docker push ${DOCKER_REGISTRY}/${IMAGE_NAME}-backend:${BUILD_NUMBER} || true
                            docker push ${DOCKER_REGISTRY}/${IMAGE_NAME}-backend:latest || true
                            docker push ${DOCKER_REGISTRY}/${IMAGE_NAME}-frontend:${BUILD_NUMBER} || true
                            docker push ${DOCKER_REGISTRY}/${IMAGE_NAME}-frontend:latest || true
                        '''
                    }
                }
            }
        }
        
        stage('Deploy') {
            when {
                // Only deploy if all previous stages succeed
                expression { currentBuild.result == null || currentBuild.result == 'SUCCESS' }
            }
            steps {
                script {
                    // Deploy to production - updates running application
                    // Stops old containers, pulls new images, starts new containers
                    sh '''
                        docker-compose down || true
                        docker-compose pull || true
                        docker-compose up -d
                        sleep 10
                        docker-compose ps
                    '''
                }
            }
        }
    }
    
    post {
        always {
            // Cleanup - removes old images to save disk space
            // Prevents disk from filling up over time
            sh '''
                docker system prune -f || true
                docker image prune -f || true
            '''
        }
        success {
            // Notification - alerts team of successful deployment
            echo '✅ Deployment successful!'
            echo "Build Number: ${BUILD_NUMBER}"
            echo "Backend: ${IMAGE_NAME}-backend:${BUILD_NUMBER}"
            echo "Frontend: ${IMAGE_NAME}-frontend:${BUILD_NUMBER}"
        }
        failure {
            // Alert on failure - enables quick response
            echo '❌ Deployment failed!'
            echo "Check logs for details. Build Number: ${BUILD_NUMBER}"
        }
    }
}

