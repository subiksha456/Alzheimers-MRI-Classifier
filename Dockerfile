FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    TF_CPP_MIN_LOG_LEVEL=2 \
    TF_ENABLE_ONEDNN_OPTS=0 \
    OMP_NUM_THREADS=1 \
    TF_NUM_INTRAOP_THREADS=1 \
    TF_NUM_INTEROP_THREADS=1 \
    MALLOC_ARENA_MAX=2 \
    KERAS_HOME=/tmp/keras_home

WORKDIR /app

# Install CPU-only TensorFlow and backend dependencies to keep image size and RAM low
COPY backend/requirements.txt /app/backend/requirements.txt
RUN sed 's/^tensorflow>=.*/tensorflow-cpu>=2.16.0,<2.21.0/' /app/backend/requirements.txt > /tmp/requirements-docker.txt \
    && pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r /tmp/requirements-docker.txt \
    && rm -f /tmp/requirements-docker.txt

# Copy backend code, trained model, and evaluation artifacts
COPY backend /app/backend
COPY models /app/models
COPY results /app/results

WORKDIR /app/backend

EXPOSE 8000

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1"]
