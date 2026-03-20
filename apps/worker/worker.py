"""
FlowForge Worker - Background Pipeline Execution
"""
# -*- coding: utf-8 -*-
import asyncio
import random
from datetime import datetime
from typing import Dict, Any
import os
import sys

# Set UTF-8 encoding for Windows console
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

# Mock mode configuration
MOCK_DB = os.getenv("MOCK_DB", "true").lower() == "true"
MOCK_KAFKA = os.getenv("MOCK_KAFKA", "true").lower() == "true"
WORKER_CONCURRENCY = int(os.getenv("WORKER_CONCURRENCY", "2"))


class MockEventBus:
    """Mock Kafka-compatible event bus"""

    def __init__(self):
        self.topics: Dict[str, list] = {}
        self.consumer_groups: Dict[str, int] = {}

    async def subscribe(self, topic: str, group_id: str):
        """Subscribe to a topic"""
        print(f"📥 Subscribed to topic '{topic}' (group: {group_id})")
        if topic not in self.topics:
            self.topics[topic] = []
        return []

    async def consume(self, topic: str, max_messages: int = 100):
        """Consume messages from topic"""
        messages = self.topics.get(topic, [])
        return messages[:max_messages]

    async def produce(self, topic: str, message: Dict[str, Any]):
        """Produce message to topic"""
        if topic not in self.topics:
            self.topics[topic] = []
        message["offset"] = len(self.topics[topic])
        message["timestamp"] = datetime.utcnow().isoformat()
        self.topics[topic].append(message)
        print(f"📤 Produced message to '{topic}' (offset: {message['offset']})")


class MockWorker:
    """Mock pipeline worker"""

    def __init__(self, worker_id: int):
        self.worker_id = worker_id
        self.event_bus = MockEventBus()
        self.active = True

    async def process_pipeline(self, pipeline_id: str, pipeline_data: Dict[str, Any]):
        """Process a pipeline (mock execution)"""
        print(f"⚙️  Worker {self.worker_id}: Processing pipeline {pipeline_id}")

        nodes = pipeline_data.get("dag", {}).get("nodes", [])
        edges = pipeline_data.get("dag", {}).get("edges", [])

        # Simulate node execution
        for node in nodes:
            node_id = node.get("id")
            node_type = node.get("type")

            print(f"  → Executing node: {node_id} ({node_type})")

            # Simulate processing time
            await asyncio.sleep(random.uniform(0.1, 0.5))

            # Simulate success/failure
            success = random.random() > 0.05  # 95% success rate
            if success:
                print(f"  ✓ Node {node_id} completed successfully")
            else:
                print(f"  ✗ Node {node_id} failed (will retry)")
                await asyncio.sleep(0.2)
                print(f"  ✓ Node {node_id} retry successful")

        print(f"✅ Worker {self.worker_id}: Pipeline {pipeline_id} completed")

        return {
            "status": "completed",
            "nodesProcessed": len(nodes),
            "duration": random.uniform(1.0, 3.0),
        }

    async def start(self):
        """Start worker"""
        print(f"🚀 Worker {self.worker_id} started (mock mode)")

        # Subscribe to pipeline events
        await self.event_bus.subscribe("pipeline-events", f"worker-{self.worker_id}")

        while self.active:
            # Simulate polling for work
            await asyncio.sleep(5)

            # Simulate receiving work
            if random.random() > 0.7:  # 30% chance of work
                pipeline_id = f"pipeline-{random.randint(1, 100)}"
                pipeline_data = {
                    "dag": {
                        "nodes": [
                            {"id": f"node-{i}", "type": "api_source"}
                            for i in range(random.randint(2, 5))
                        ],
                        "edges": [],
                    }
                }
                await self.process_pipeline(pipeline_id, pipeline_data)

    def stop(self):
        """Stop worker"""
        self.active = False
        print(f"👋 Worker {self.worker_id} stopped")


async def main():
    """Main worker entry point"""
    print("=" * 60)
    print("🔧 FlowForge Worker")
    print("=" * 60)
    print(f"Configuration:")
    print(f"  - Mock DB: {MOCK_DB}")
    print(f"  - Mock Kafka: {MOCK_KAFKA}")
    print(f"  - Concurrency: {WORKER_CONCURRENCY}")
    print("=" * 60)

    # Start multiple workers
    workers = [MockWorker(i) for i in range(WORKER_CONCURRENCY)]

    try:
        await asyncio.gather(*[w.start() for w in workers])
    except KeyboardInterrupt:
        print("\n👋 Shutting down workers...")
        for worker in workers:
            worker.stop()


if __name__ == "__main__":
    asyncio.run(main())
