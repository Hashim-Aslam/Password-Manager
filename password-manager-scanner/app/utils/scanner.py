import socket
import threading
import json
import time
from typing import List, Dict, Any, Optional

common_ports = {
    21: "FTP",
    22: "SSH",
    23: "Telnet",
    25: "SMTP",
    53: "DNS",
    80: "HTTP",
    110: "POP3",
    143: "IMAP",
    443: "HTTPS",
    465: "SMTPS",
    587: "SMTP (submission)",
    993: "IMAPS",
    995: "POP3S",
    3306: "MySQL",
    5432: "PostgreSQL",
    8080: "HTTP Proxy"
}

# Sample vulnerability database
vulnerability_db = {
    "SSH": {
        "OpenSSH 7.5": {
            "description": "Multiple vulnerabilities in OpenSSH 7.5",
            "severity": "high",
            "reference": "https://www.cvedetails.com/vulnerability-list/vendor_id-97/product_id-585/version_id-226636/Openbsd-Openssh-7.5.html"
        }
    },
    "HTTP": {
        "Apache 2.4.6": {
            "description": "Multiple vulnerabilities in Apache 2.4.6",
            "severity": "medium",
            "reference": "https://www.cvedetails.com/vulnerability-list/vendor_id-45/product_id-66/version_id-169002/Apache-Http-Server-2.4.6.html"
        },
        "nginx 1.14.0": {
            "description": "Vulnerabilities in nginx 1.14.0",
            "severity": "medium",
            "reference": "https://www.cvedetails.com/vulnerability-list/vendor_id-10048/product_id-17956/version_id-253980/Nginx-Nginx-1.14.0.html"
        }
    }
}

def scan_port(target: str, port: int, timeout: float = 1.0) -> Dict[str, Any]:
    """Scan a single port and grab banner if available"""
    result = {
        "port": port,
        "status": "closed",
        "service": common_ports.get(port, "Unknown"),
        "banner": None,
        "vulnerabilities": []
    }
    
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(timeout)
        
        if sock.connect_ex((target, port)) == 0:
            result["status"] = "open"
            
            # Banner grabbing
            try:
                # Send a request appropriate for the port
                if port == 80 or port == 443 or port == 8080:
                    sock.send(b"GET / HTTP/1.1\r\nHost: " + target.encode() + b"\r\n\r\n")
                elif port == 21 or port == 22 or port == 25 or port == 110:
                    pass  # Just read the banner
                
                banner = sock.recv(1024).decode('utf-8', errors='ignore').strip()
                result["banner"] = banner
                
                # Check for vulnerabilities
                service = result["service"]
                if service in vulnerability_db:
                    for version, vuln_info in vulnerability_db[service].items():
                        if version in banner:
                            result["vulnerabilities"].append({
                                "version": version,
                                "description": vuln_info["description"],
                                "severity": vuln_info["severity"],
                                "reference": vuln_info["reference"]
                            })
            except:
                pass  # Ignore errors in banner grabbing
    except:
        result["status"] = "filtered"
    finally:
        try:
            sock.close()
        except:
            pass
    
    return result

def scan_target(target: str, ports: Optional[List[int]] = None, timeout: float = 1.0) -> Dict[str, Any]:
    """Scan a target for open ports and vulnerabilities"""
    if not ports:
        ports = list(common_ports.keys())
    
    start_time = time.time()
    results = []
    threads = []
    
    # Use threading for faster scanning
    for port in ports:
        thread = threading.Thread(target=lambda p=port: results.append(scan_port(target, p, timeout)))
        threads.append(thread)
        thread.start()
    
    # Wait for all threads to complete
    for thread in threads:
        thread.join()
    
    scan_time = time.time() - start_time
    
    # Count open ports and vulnerabilities
    open_ports = len([r for r in results if r["status"] == "open"])
    total_vulnerabilities = sum(len(r["vulnerabilities"]) for r in results)
    
    # Group vulnerabilities by severity
    vuln_by_severity = {
        "critical": 0,
        "high": 0,
        "medium": 0,
        "low": 0
    }
    
    for result in results:
        for vuln in result["vulnerabilities"]:
            if vuln["severity"] in vuln_by_severity:
                vuln_by_severity[vuln["severity"]] += 1
    
    return {
        "target": target,
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()),
        "scan_duration_seconds": round(scan_time, 2),
        "ports_scanned": len(ports),
        "open_ports": open_ports,
        "total_vulnerabilities": total_vulnerabilities,
        "vulnerabilities_by_severity": vuln_by_severity,
        "results": sorted(results, key=lambda x: x["port"])
    }